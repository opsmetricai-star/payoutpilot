import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { beforeAll, describe, expect, it } from "vitest";

// Runs the real migration on an in-process Postgres with minimal stand-ins for Supabase's auth/storage schemas.
const SHIM = `
create role anon; create role authenticated; create role service_role bypassrls;
create schema auth; create schema storage;
create table auth.users(id uuid primary key, email text, raw_user_meta_data jsonb default '{}');
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true),'')::uuid $$;
create table storage.buckets(id text primary key, name text, public boolean, file_size_limit int, allowed_mime_types text[]);
create table storage.objects(id serial, bucket_id text, name text);
create function storage.foldername(n text) returns text[] language sql as $$ select string_to_array(n,'/') $$;
grant usage on schema public, auth to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
`;

const U = { owner: "00000000-0000-0000-0000-000000000001", approver: "00000000-0000-0000-0000-000000000002", outsider: "00000000-0000-0000-0000-000000000003" };
let db: PGlite;
let org = "";
let supplier = "";

async function as<T = any>(user: string, sql: string, params: unknown[] = []) {
  await db.exec(`reset role; select set_config('test.uid','${user}',false); set role authenticated;`);
  try { return (await db.query<T>(sql, params)).rows; }
  finally { await db.exec("reset role"); }
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(SHIM);
  await db.exec(readFileSync("supabase/migrations/0001_init.sql", "utf8"));
  for (const [name, id] of Object.entries(U)) await db.query("insert into auth.users(id,email) values ($1,$2)", [id, `${name}@example.test`]);
  org = (await as<{ o: string }>(U.owner, "select create_organization('Test Co') o"))[0].o;
  await db.query("insert into memberships values ($1,$2,'approver')", [org, U.approver]);
  supplier = (await as<{ id: string }>(U.owner, "insert into suppliers(org_id,name,bank_account_last4,status) values ($1,'Acme','4242','active') returning id", [org]))[0].id;
}, 60000);

const newBill = async (number: string, amount: number, po: string | null = null) =>
  (await as<{ id: string; status: string; match_status: string }>(U.owner,
    "insert into bills(org_id,supplier_id,invoice_number,amount,due_date,po_id,status) values ($1,$2,$3,$4,current_date,$5,'paid') returning id,status,match_status",
    [org, supplier, number, amount, po]))[0];

describe("row level security", () => {
  it("hides another workspace's data", async () => {
    expect(await as(U.outsider, "select * from suppliers")).toHaveLength(0);
    await expect(as(U.outsider, "insert into suppliers(org_id,name) values ($1,'x')", [org])).rejects.toThrow(/row-level security/);
  });
  it("blocks self-service subscriptions and trial extension", async () => {
    await expect(as(U.owner, "insert into subscriptions(org_id,plan,source) values ($1,'scale','admin')", [org])).rejects.toThrow(/row-level security/);
    await expect(as(U.owner, "update organizations set trial_ends_at = now() + interval '9 years'")).rejects.toThrow(/permission denied/);
  });
  it("rejects cross-workspace references", async () => {
    const other = (await as<{ o: string }>(U.outsider, "select create_organization('Other Co') o"))[0].o;
    await expect(as(U.outsider, "insert into bills(org_id,supplier_id,invoice_number,amount,due_date) values ($1,$2,'X',1,current_date)", [other, supplier])).rejects.toThrow(/another workspace/);
  });
});

describe("bill workflow", () => {
  it("forces new bills to draft and forbids direct approval", async () => {
    const b = await newBill("INV-1", 500);
    expect(b.status).toBe("draft");
    await expect(as(U.owner, "update bills set status='approved' where id=$1", [b.id])).rejects.toThrow(/approval workflow/);
  });
  it("submits, enforces separation of duties, approves, batches and settles", async () => {
    const b = await newBill("INV-2", 900);
    await as(U.owner, "select submit_bill($1)", [b.id]);
    await expect(as(U.owner, "select decide_bill($1,'approved')", [b.id])).rejects.toThrow(/Separation of duties/);
    expect((await as(U.approver, "select decide_bill($1,'approved') r", [b.id]))[0].r).toBe("approved");
    const batch = (await as(U.owner, "select create_payment_batch(array[$1]::uuid[],'Run 1') b", [b.id]))[0].b;
    await as(U.owner, "select settle_batch($1,'paid')", [batch]);
    expect((await as(U.owner, "select status from bills where id=$1", [b.id]))[0].status).toBe("paid");
  });
  it("requires two approvals above the threshold", async () => {
    const b = await newBill("INV-3", 25000);
    await as(U.owner, "select submit_bill($1)", [b.id]);
    expect((await as(U.approver, "select decide_bill($1,'approved') r", [b.id]))[0].r).toBe("pending_approval");
  });
  it("three-way matches against received value", async () => {
    const po = (await as(U.owner, "insert into purchase_orders(org_id,po_number,supplier_id,amount,received_amount) values ($1,'PO-1',$2,1000,600) returning id", [org, supplier]))[0].id;
    expect((await newBill("INV-4", 600, po)).match_status).toBe("matched");
    expect((await newBill("INV-5", 100, po)).match_status).toBe("exception");
  });
  it("rejects duplicate invoice numbers", async () => {
    await expect(newBill("INV-1", 500)).rejects.toThrow(/duplicate key/);
  });
});

describe("hardening", () => {
  it("keeps internal functions away from API users", async () => {
    await expect(as(U.outsider, "select notify($1,'x','x','x')", [org])).rejects.toThrow(/permission denied/);
  });
  it("does not let a submitter pose as someone else", async () => {
    const e = (await as(U.owner, "insert into expenses(org_id,merchant,amount,user_id) values ($1,'Taxi',5,$2) returning user_id", [org, U.approver]))[0];
    expect(e.user_id).toBe(U.owner);
  });
});

describe("limits", () => {
  it("meters AI actions against the plan", async () => {
    for (let i = 0; i < 20; i++) await as(U.owner, "select consume_ai($1)", [org]);
    await expect(as(U.owner, "select consume_ai($1)", [org])).rejects.toThrow(/limit reached/);
  });
  it("locks decided expenses", async () => {
    const e = (await as(U.owner, "insert into expenses(org_id,merchant,amount,status) values ($1,'Cafe',10,'reimbursed') returning id,status", [org]))[0];
    expect(e.status).toBe("submitted");
    await as(U.approver, "select decide_record('expense',$1,'approved')", [e.id]);
    await expect(as(U.owner, "update expenses set amount = 9999 where id=$1", [e.id])).rejects.toThrow(/locked/);
  });
});
