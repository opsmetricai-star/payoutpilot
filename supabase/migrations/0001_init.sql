-- PayoutPilot schema. Run once in the Supabase SQL editor (or `supabase db push`).
create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- core tables
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  current_org uuid,
  created_at timestamptz not null default now()
);

create table organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 2 and 120),
  base_currency text not null default 'USD',
  country text default 'US',
  trial_ends_at timestamptz not null default now() + interval '14 days',
  dual_approval_over numeric(14,2) not null default 10000,
  po_tolerance_pct numeric(5,2) not null default 2,
  created_at timestamptz not null default now()
);
alter table profiles add foreign key (current_org) references organizations(id) on delete set null;

create table memberships (
  org_id uuid not null references organizations(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  role text not null check (role in ('owner','admin','approver','member','viewer')),
  created_at timestamptz not null default now(),
  primary key (org_id, user_id)
);

create table invitations (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  email text not null,
  role text not null default 'member' check (role in ('admin','approver','member','viewer')),
  token uuid not null unique default gen_random_uuid(),
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);

create table subscriptions (
  org_id uuid primary key references organizations(id) on delete cascade,
  plan text not null check (plan in ('starter','growth','scale')),
  status text not null default 'active' check (status in ('active','past_due','canceled')),
  source text not null check (source in ('stripe','admin')),
  stripe_customer_id text,
  stripe_subscription_id text,
  current_period_end timestamptz,
  updated_at timestamptz not null default now()
);
create table stripe_events (id text primary key, type text not null, received_at timestamptz not null default now());

-- ---------------------------------------------------------------- finance data
create table entities (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  name text not null, country text not null default 'US', currency text not null default 'USD', tax_id text,
  created_at timestamptz not null default now()
);

create table suppliers (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  kind text not null default 'supplier' check (kind in ('supplier','payee')),
  name text not null, email text, country text default 'US', currency text not null default 'USD',
  payment_method text not null default 'bank_transfer' check (payment_method in ('bank_transfer','ach','wire','paypal','check')),
  bank_name text, bank_account_last4 text, bank_routing text, paypal_email text,
  tax_form_status text not null default 'missing' check (tax_form_status in ('missing','received','verified','invalid')),
  status text not null default 'invited' check (status in ('invited','active','blocked')),
  risk_note text,
  portal_token uuid not null unique default gen_random_uuid(),
  bank_changed_at timestamptz,
  created_at timestamptz not null default now()
);

create table purchase_requests (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  title text not null, description text, supplier_id uuid references suppliers(id) on delete set null,
  amount numeric(14,2) not null check (amount >= 0), currency text not null default 'USD',
  department text, needed_by date,
  status text not null default 'pending' check (status in ('pending','approved','rejected','ordered')),
  requested_by uuid references profiles(id), decided_by uuid references profiles(id),
  created_at timestamptz not null default now()
);

create table purchase_orders (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  po_number text not null, supplier_id uuid not null references suppliers(id) on delete restrict,
  request_id uuid references purchase_requests(id) on delete set null,
  description text, amount numeric(14,2) not null check (amount >= 0), currency text not null default 'USD',
  received_amount numeric(14,2) not null default 0 check (received_amount >= 0),
  status text not null default 'open' check (status in ('open','closed','canceled')),
  created_at timestamptz not null default now(),
  unique (org_id, po_number)
);

create table bills (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  entity_id uuid references entities(id) on delete set null,
  supplier_id uuid not null references suppliers(id) on delete restrict,
  po_id uuid references purchase_orders(id) on delete set null,
  invoice_number text not null, issue_date date not null default current_date, due_date date not null,
  currency text not null default 'USD',
  amount numeric(14,2) not null check (amount > 0), tax_amount numeric(14,2) not null default 0,
  gl_code text, description text, lines jsonb not null default '[]',
  file_path text,
  source text not null default 'manual' check (source in ('manual','ai_capture','portal','self_billing','csv','api')),
  match_status text not null default 'no_po' check (match_status in ('no_po','matched','exception')),
  status text not null default 'draft' check (status in ('draft','pending_approval','approved','rejected','scheduled','paid')),
  approvals_required int not null default 1,
  created_by uuid references profiles(id),
  created_at timestamptz not null default now(),
  unique (org_id, supplier_id, invoice_number)
);

create table approvals (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  bill_id uuid not null references bills(id) on delete cascade,
  user_id uuid not null references profiles(id),
  decision text not null check (decision in ('approved','rejected')),
  comment text, created_at timestamptz not null default now(),
  unique (bill_id, user_id)
);

create table payment_batches (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  name text not null, total numeric(14,2) not null default 0, currency text not null default 'USD',
  status text not null default 'scheduled' check (status in ('scheduled','paid','canceled')),
  created_by uuid references profiles(id), created_at timestamptz not null default now(), paid_at timestamptz
);

create table payments (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  batch_id uuid not null references payment_batches(id) on delete cascade,
  bill_id uuid not null references bills(id) on delete restrict,
  supplier_id uuid not null references suppliers(id) on delete restrict,
  amount numeric(14,2) not null, currency text not null, method text not null,
  status text not null default 'scheduled' check (status in ('scheduled','paid','canceled')),
  reference text not null, paid_at timestamptz, reconciled_at timestamptz,
  created_at timestamptz not null default now()
);

create table expenses (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  user_id uuid not null references profiles(id) default auth.uid(),
  merchant text not null, category text not null default 'Other', amount numeric(14,2) not null check (amount > 0),
  currency text not null default 'USD', spent_on date not null default current_date, note text, file_path text,
  status text not null default 'submitted' check (status in ('submitted','approved','rejected','reimbursed')),
  decided_by uuid references profiles(id), created_at timestamptz not null default now()
);

create table cards (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  label text not null, holder text not null, kind text not null default 'virtual' check (kind in ('virtual','physical')),
  last4 text check (last4 is null or last4 ~ '^[0-9]{4}$'),
  monthly_limit numeric(14,2) not null check (monthly_limit > 0), currency text not null default 'USD',
  status text not null default 'active' check (status in ('active','frozen','closed')),
  created_at timestamptz not null default now()
);

create table card_transactions (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  card_id uuid not null references cards(id) on delete cascade,
  merchant text not null, amount numeric(14,2) not null check (amount > 0), spent_on date not null default current_date,
  created_at timestamptz not null default now()
);

create table bank_accounts (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  name text not null, bank text, currency text not null default 'USD',
  balance numeric(16,2) not null default 0, as_of date not null default current_date,
  created_at timestamptz not null default now()
);

create table cash_entries (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  label text not null, direction text not null check (direction in ('in','out')),
  amount numeric(14,2) not null check (amount > 0), expected_on date not null,
  recurrence text not null default 'once' check (recurrence in ('once','weekly','monthly')),
  created_at timestamptz not null default now()
);

create table tax_forms (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  supplier_id uuid not null references suppliers(id) on delete cascade,
  form_type text not null check (form_type in ('W-9','W-8BEN','W-8BEN-E','VAT')),
  legal_name text not null, tin_last4 text, country text,
  file_path text, validation_notes text,
  status text not null default 'received' check (status in ('received','verified','invalid')),
  created_at timestamptz not null default now()
);

create table bank_lines (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  posted_on date not null, description text not null, amount numeric(14,2) not null,
  payment_id uuid unique references payments(id) on delete set null,
  created_at timestamptz not null default now()
);

create table notifications (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  title text not null, body text, href text,
  read_by uuid[] not null default '{}', created_at timestamptz not null default now()
);

create table audit_logs (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  user_id uuid, action text not null, table_name text not null, record_id uuid,
  created_at timestamptz not null default now()
);

create table usage_events (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  kind text not null, user_id uuid, created_at timestamptz not null default now()
);

create table api_keys (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  name text not null, prefix text not null, key_hash text not null unique,
  revoked_at timestamptz, last_used_at timestamptz, created_at timestamptz not null default now()
);

create table leads (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('demo','contact','support','partner','newsletter','insider')),
  name text, email text not null check (length(email) <= 200), company text,
  message text check (length(message) <= 4000), created_at timestamptz not null default now()
);

create index on bills (org_id, status);
create index on payments (org_id, status);
create index on suppliers (org_id);
create index on audit_logs (org_id, created_at desc);
create index on usage_events (org_id, kind, created_at);

-- ---------------------------------------------------------------- helpers
create function my_role(o uuid) returns text language sql stable security definer set search_path = public as
$$ select role from memberships where org_id = o and user_id = auth.uid() $$;

create function plan_limits(o uuid) returns table(plan text, bills int, users int, entities int, ai int)
language sql stable security definer set search_path = public as $$
  with p as (
    select coalesce(
      (select s.plan from subscriptions s where s.org_id = o and s.status = 'active'
         and (s.current_period_end is null or s.current_period_end > now() - interval '3 days')),
      (select case when g.trial_ends_at > now() then 'trial' else 'none' end from organizations g where g.id = o)
    ) as plan)
  select p.plan,
    case p.plan when 'scale' then 5000 when 'growth' then 500 when 'starter' then 100 when 'trial' then 25 else 0 end,
    case p.plan when 'scale' then 50 when 'growth' then 10 when 'starter' then 3 when 'trial' then 3 else 1 end,
    case p.plan when 'scale' then 20 when 'growth' then 3 when 'starter' then 1 when 'trial' then 1 else 0 end,
    case p.plan when 'scale' then 1000 when 'growth' then 250 when 'starter' then 50 when 'trial' then 20 else 0 end
  from p
$$;

create function notify(o uuid, t text, b text, h text) returns void language sql security definer set search_path = public as
$$ insert into notifications(org_id, title, body, href) values (o, t, b, h) $$;
-- Supabase grants execute to API roles by default, so revoke from them explicitly.
revoke execute on function notify(uuid,text,text,text) from public, anon, authenticated;
grant execute on function notify(uuid,text,text,text) to service_role;

create function handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles(id, email, full_name) values (new.id, new.email, new.raw_user_meta_data->>'full_name')
  on conflict (id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

create function create_organization(org_name text, currency text default 'USD', org_country text default 'US')
returns uuid language plpgsql security definer set search_path = public as $$
declare o uuid;
begin
  if auth.uid() is null then raise exception 'Sign in required'; end if;
  if (select count(*) from memberships where user_id = auth.uid() and role = 'owner') >= 3 then
    raise exception 'You can own at most 3 workspaces'; end if;
  insert into organizations(name, base_currency, country) values (trim(org_name), currency, org_country) returning id into o;
  insert into memberships values (o, auth.uid(), 'owner');
  insert into entities(org_id, name, country, currency) values (o, trim(org_name), org_country, currency);
  update profiles set current_org = o where id = auth.uid();
  perform notify(o, 'Welcome to PayoutPilot', 'Your 14-day trial has started. Add a supplier to begin.', '/app/suppliers');
  return o;
end $$;

create function accept_invitation(invite uuid) returns uuid language plpgsql security definer set search_path = public as $$
declare i invitations; mail text;
begin
  select email into mail from profiles where id = auth.uid();
  select * into i from invitations where token = invite and accepted_at is null and created_at > now() - interval '14 days';
  if i.id is null then raise exception 'Invitation is invalid or expired'; end if;
  if lower(i.email) <> lower(mail) then raise exception 'This invitation was sent to a different email address'; end if;
  if (select count(*) from memberships where org_id = i.org_id) >= (select users from plan_limits(i.org_id)) then
    raise exception 'The workspace has reached its user limit'; end if;
  insert into memberships values (i.org_id, auth.uid(), i.role) on conflict do nothing;
  update invitations set accepted_at = now() where id = i.id;
  update profiles set current_org = i.org_id where id = auth.uid();
  return i.org_id;
end $$;

-- ---------------------------------------------------------------- guards
create function enforce_limits() returns trigger language plpgsql security definer set search_path = public as $$
declare l record; n int;
begin
  select * into l from plan_limits(new.org_id);
  if tg_table_name = 'bills' then
    select count(*) into n from bills where org_id = new.org_id and created_at >= date_trunc('month', now());
    if n >= l.bills then raise exception 'Monthly bill limit reached for your plan (%). Upgrade on the Billing page.', l.bills; end if;
  elsif tg_table_name = 'entities' then
    select count(*) into n from entities where org_id = new.org_id;
    if n >= greatest(l.entities, 1) then raise exception 'Entity limit reached for your plan (%).', l.entities; end if;
  end if;
  return new;
end $$;
create trigger bills_limit before insert on bills for each row execute function enforce_limits();
create trigger entities_limit before insert on entities for each row execute function enforce_limits();

-- Rows referenced across tables must belong to the same organisation.
create function same_org() returns trigger language plpgsql security definer set search_path = public as $$
declare r jsonb := to_jsonb(new); pair text[]; ref uuid; owner uuid;
begin
  foreach pair slice 1 in array array[['supplier_id','suppliers'],['po_id','purchase_orders'],['entity_id','entities'],
    ['card_id','cards'],['request_id','purchase_requests'],['payment_id','payments']] loop
    ref := (r->>pair[1])::uuid;
    if ref is not null then
      execute format('select org_id from %I where id = $1', pair[2]) into owner using ref;
      if owner is distinct from new.org_id then raise exception 'Referenced record belongs to another workspace'; end if;
    end if;
  end loop;
  return new;
end $$;

-- Workflow columns can only change through the security-definer functions below.
create function guard_bill() returns trigger language plpgsql set search_path = public as $$
begin
  if current_user in ('authenticated','anon') then
    if tg_op = 'INSERT' then
      new.status := 'draft'; new.approvals_required := 1; new.created_by := auth.uid();
    elsif tg_op = 'UPDATE' then
      if new.status <> old.status or new.approvals_required <> old.approvals_required or new.org_id <> old.org_id
         or new.created_by is distinct from old.created_by then
        raise exception 'Bill status changes must go through the approval workflow'; end if;
      if old.status not in ('draft','rejected') and (new.amount, new.supplier_id, new.currency, new.invoice_number, new.po_id)
         is distinct from (old.amount, old.supplier_id, old.currency, old.invoice_number, old.po_id) then
        raise exception 'Submitted bills are locked'; end if;
    elsif old.status not in ('draft','rejected') then raise exception 'Only draft or rejected bills can be deleted';
    end if;
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $$;
create trigger bills_guard before insert or update or delete on bills for each row execute function guard_bill();

create function match_bill() returns trigger language plpgsql security definer set search_path = public as $$
declare p purchase_orders; tol numeric; billed numeric;
begin
  if new.po_id is null then new.match_status := 'no_po'; return new; end if;
  select * into p from purchase_orders where id = new.po_id;
  select po_tolerance_pct into tol from organizations where id = new.org_id;
  select coalesce(sum(amount),0) into billed from bills where po_id = new.po_id and id <> new.id and status <> 'rejected';
  -- three-way: supplier and currency agree, and total billed stays within both ordered and received value
  if p.supplier_id = new.supplier_id and p.currency = new.currency
     and billed + new.amount <= p.amount * (1 + tol/100)
     and billed + new.amount <= p.received_amount * (1 + tol/100)
  then new.match_status := 'matched'; else new.match_status := 'exception'; end if;
  return new;
end $$;
create trigger bills_match before insert or update on bills for each row execute function match_bill();

create function submit_bill(bill uuid) returns void language plpgsql security definer set search_path = public as $$
declare b bills; threshold numeric; approvers int;
begin
  select * into b from bills where id = bill for update;
  if b.id is null or coalesce(my_role(b.org_id),'viewer') = 'viewer' then raise exception 'Not allowed'; end if;
  if b.status not in ('draft','rejected') then raise exception 'Only draft or rejected bills can be submitted'; end if;
  update bills set po_id = po_id where id = bill returning * into b; -- re-run PO matching with current receipts
  select dual_approval_over into threshold from organizations where id = b.org_id;
  select count(*) into approvers from memberships where org_id = b.org_id and role in ('owner','admin','approver');
  delete from approvals where bill_id = bill;
  update bills set status = 'pending_approval',
    approvals_required = case when (b.amount >= threshold or b.match_status = 'exception') and approvers > 1 then 2 else 1 end
    where id = bill;
  perform notify(b.org_id, 'Bill awaiting approval', b.invoice_number || ' · ' || b.currency || ' ' || b.amount, '/app/approvals');
end $$;

create function decide_bill(bill uuid, decision text, note text default null) returns text
language plpgsql security definer set search_path = public as $$
declare b bills; n int; r text; result text;
begin
  select * into b from bills where id = bill for update;
  r := my_role(b.org_id);
  if b.id is null or coalesce(r,'') not in ('owner','admin','approver') then raise exception 'Only approvers can decide bills'; end if;
  if b.status <> 'pending_approval' then raise exception 'Bill is not awaiting approval'; end if;
  if b.created_by = auth.uid() and (select count(*) from memberships where org_id = b.org_id and role in ('owner','admin','approver')) > 1
    then raise exception 'Separation of duties: someone else must approve a bill you entered'; end if;
  insert into approvals(org_id, bill_id, user_id, decision, comment) values (b.org_id, bill, auth.uid(), decision, note);
  select count(*) into n from approvals where bill_id = bill and approvals.decision = 'approved';
  result := case when decision = 'rejected' then 'rejected' when n >= b.approvals_required then 'approved' else 'pending_approval' end;
  update bills set status = result where id = bill;
  if result <> 'pending_approval' then
    perform notify(b.org_id, 'Bill ' || result, b.invoice_number, '/app/bills/' || bill); end if;
  return result;
end $$;

create function create_payment_batch(bill_ids uuid[], batch_name text) returns uuid
language plpgsql security definer set search_path = public as $$
declare o uuid; cur text; batch uuid; b bills; s suppliers; sum_total numeric := 0;
begin
  if coalesce(array_length(bill_ids,1),0) = 0 then raise exception 'Select at least one bill'; end if;
  select org_id, currency into o, cur from bills where id = bill_ids[1];
  if coalesce(my_role(o),'') not in ('owner','admin') then raise exception 'Only admins can schedule payments'; end if;
  insert into payment_batches(org_id, name, currency, created_by) values (o, batch_name, cur, auth.uid()) returning id into batch;
  for b in select * from bills where id = any(bill_ids) for update loop
    if b.org_id <> o then raise exception 'Not allowed'; end if;
    if b.currency <> cur then raise exception 'A batch can only contain one currency'; end if;
    if b.status <> 'approved' then raise exception 'Bill % is not approved', b.invoice_number; end if;
    select * into s from suppliers where id = b.supplier_id;
    if s.status = 'blocked' then raise exception 'Supplier % is blocked', s.name; end if;
    if s.bank_account_last4 is null and s.paypal_email is null and s.payment_method <> 'check' then
      raise exception 'Supplier % has no payment details yet', s.name; end if;
    insert into payments(org_id, batch_id, bill_id, supplier_id, amount, currency, method, reference)
      values (o, batch, b.id, s.id, b.amount, b.currency, s.payment_method, 'PP-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,10)));
    update bills set status = 'scheduled' where id = b.id;
    sum_total := sum_total + b.amount;
  end loop;
  update payment_batches set total = sum_total where id = batch;
  return batch;
end $$;

-- Records that a batch was paid outside PayoutPilot (bank portal / file upload). It does not move money.
create function settle_batch(batch uuid, outcome text) returns void language plpgsql security definer set search_path = public as $$
declare p payment_batches;
begin
  select * into p from payment_batches where id = batch for update;
  if p.id is null or coalesce(my_role(p.org_id),'') not in ('owner','admin') then raise exception 'Not allowed'; end if;
  if p.status <> 'scheduled' then raise exception 'Batch is already closed'; end if;
  if outcome not in ('paid','canceled') then raise exception 'Unknown outcome'; end if;
  update payment_batches set status = outcome, paid_at = case when outcome = 'paid' then now() end where id = batch;
  update payments set status = outcome, paid_at = case when outcome = 'paid' then now() end where batch_id = batch;
  update bills set status = case when outcome = 'paid' then 'paid' else 'approved' end
    where id in (select bill_id from payments where batch_id = batch);
  perform notify(p.org_id, 'Payment batch ' || outcome, p.name, '/app/payments');
end $$;

create function decide_record(kind text, record uuid, decision text) returns void language plpgsql security definer set search_path = public as $$
declare o uuid; st text; who uuid; r text;
begin
  if kind = 'expense' then select org_id, status, user_id into o, st, who from expenses where id = record for update;
  elsif kind = 'request' then select org_id, status, requested_by into o, st, who from purchase_requests where id = record for update;
  else raise exception 'Unknown record type'; end if;
  r := my_role(o);
  if coalesce(r,'') not in ('owner','admin','approver') then raise exception 'Only approvers can do this'; end if;
  if who = auth.uid() and (select count(*) from memberships where org_id = o and role in ('owner','admin','approver')) > 1
    then raise exception 'Someone else must approve your own submission'; end if;
  if kind = 'expense' then
    if not ((st = 'submitted' and decision in ('approved','rejected')) or (st = 'approved' and decision = 'reimbursed')) then
      raise exception 'Invalid transition'; end if;
    update expenses set status = decision, decided_by = auth.uid() where id = record;
  else
    if not ((st = 'pending' and decision in ('approved','rejected')) or (st = 'approved' and decision = 'ordered')) then
      raise exception 'Invalid transition'; end if;
    update purchase_requests set status = decision, decided_by = auth.uid() where id = record;
  end if;
end $$;

create function guard_status() returns trigger language plpgsql set search_path = public as $$
begin
  if current_user in ('authenticated','anon') then
    if tg_op = 'INSERT' then
      new.status := tg_argv[0]; new.decided_by := null;
      if tg_table_name = 'expenses' then new.user_id := auth.uid(); else new.requested_by := auth.uid(); end if;
    elsif new.status <> old.status or new.org_id <> old.org_id or new.decided_by is distinct from old.decided_by then
      raise exception 'Status changes must go through the approval workflow';
    elsif (to_jsonb(new)->>'user_id') is distinct from (to_jsonb(old)->>'user_id')
       or (to_jsonb(new)->>'requested_by') is distinct from (to_jsonb(old)->>'requested_by') then raise exception 'The submitter cannot be changed';
    elsif old.status <> tg_argv[0] then raise exception 'Decided records are locked';
    end if;
  end if;
  return new;
end $$;
create trigger expenses_guard before insert or update on expenses for each row execute function guard_status('submitted');
create trigger requests_guard before insert or update on purchase_requests for each row execute function guard_status('pending');

create function guard_supplier() returns trigger language plpgsql set search_path = public as $$
begin
  if current_user = 'authenticated' and old.status = 'blocked' and new.status <> 'blocked' and coalesce(my_role(old.org_id),'') not in ('owner','admin') then
    raise exception 'Only admins can unblock a supplier'; end if;
  if (new.bank_account_last4, new.bank_routing, new.paypal_email) is distinct from (old.bank_account_last4, old.bank_routing, old.paypal_email)
     and old.bank_account_last4 is not null then new.bank_changed_at := now(); end if;
  return new;
end $$;
create trigger suppliers_guard before update on suppliers for each row execute function guard_supplier();

create function consume_ai(o uuid) returns void language plpgsql security definer set search_path = public as $$
declare used int; lim int;
begin
  if my_role(o) is null then raise exception 'Not allowed'; end if;
  perform pg_advisory_xact_lock(hashtext(o::text));
  select ai into lim from plan_limits(o);
  select count(*) into used from usage_events where org_id = o and kind = 'ai' and created_at >= date_trunc('month', now());
  if used >= lim then raise exception 'AI action limit reached for this month (%). Upgrade on the Billing page.', lim; end if;
  insert into usage_events(org_id, kind, user_id) values (o, 'ai', auth.uid());
end $$;

create function audit() returns trigger language plpgsql security definer set search_path = public as $$
declare r jsonb := to_jsonb(case when tg_op = 'DELETE' then old else new end);
begin
  if exists(select 1 from organizations where id = (r->>'org_id')::uuid) then
    insert into audit_logs(org_id, user_id, action, table_name, record_id)
    values ((r->>'org_id')::uuid, auth.uid(), lower(tg_op) || coalesce(' → ' || (r->>'status'), ''), tg_table_name, (r->>'id')::uuid);
  end if;
  return null;
end $$;

do $$ declare t text; begin
  foreach t in array array['bills','purchase_orders','purchase_requests','card_transactions','tax_forms','bank_lines','payments'] loop
    execute format('create trigger %I_same_org before insert or update on %I for each row execute function same_org()', t, t);
  end loop;
  foreach t in array array['suppliers','bills','purchase_requests','purchase_orders','payment_batches','expenses','cards','bank_accounts','tax_forms','entities','api_keys'] loop
    execute format('create trigger %I_audit after insert or update or delete on %I for each row execute function audit()', t, t);
  end loop;
end $$;

-- ---------------------------------------------------------------- row level security
do $$ declare t text; begin
  foreach t in array array['profiles','organizations','memberships','invitations','subscriptions','stripe_events','entities','suppliers',
    'purchase_requests','purchase_orders','bills','approvals','payment_batches','payments','expenses','cards','card_transactions',
    'bank_accounts','cash_entries','tax_forms','bank_lines','notifications','audit_logs','usage_events','api_keys','leads'] loop
    execute format('alter table %I enable row level security', t);
  end loop;
  -- members read; non-viewers write
  foreach t in array array['suppliers','purchase_requests','purchase_orders','bills','expenses','cards','card_transactions',
    'bank_accounts','cash_entries','tax_forms','bank_lines'] loop
    execute format('create policy read on %I for select using (my_role(org_id) is not null)', t);
    execute format('create policy ins on %I for insert with check (my_role(org_id) in (''owner'',''admin'',''approver'',''member''))', t);
    execute format('create policy upd on %I for update using (my_role(org_id) in (''owner'',''admin'',''approver'',''member'')) with check (my_role(org_id) in (''owner'',''admin'',''approver'',''member''))', t);
    execute format('create policy del on %I for delete using (my_role(org_id) in (''owner'',''admin''))', t);
  end loop;
  -- members read; only workflow functions write
  foreach t in array array['approvals','payment_batches','payments','audit_logs','usage_events','subscriptions'] loop
    execute format('create policy read on %I for select using (my_role(org_id) is not null)', t);
  end loop;
  foreach t in array array['entities','invitations','api_keys'] loop
    execute format('create policy read on %I for select using (my_role(org_id) is not null)', t);
    execute format('create policy admin_write on %I for all using (my_role(org_id) in (''owner'',''admin'')) with check (my_role(org_id) in (''owner'',''admin''))', t);
  end loop;
end $$;

-- bill deletion is allowed to anyone who can edit (guard_bill limits it to drafts)
drop policy del on bills;
create policy del on bills for delete using (my_role(org_id) in ('owner','admin','approver','member'));
-- reconciliation marks payments
create policy reconcile on payments for update using (my_role(org_id) in ('owner','admin')) with check (my_role(org_id) in ('owner','admin'));

create policy self_read on profiles for select using (id = auth.uid() or exists (
  select 1 from memberships m where m.user_id = profiles.id and my_role(m.org_id) is not null));
create policy self_update on profiles for update using (id = auth.uid())
  with check (id = auth.uid() and (current_org is null or my_role(current_org) is not null));
create policy read on organizations for select using (my_role(id) is not null);
create policy upd on organizations for update using (my_role(id) in ('owner','admin'));
create policy read on memberships for select using (my_role(org_id) is not null);
create policy manage_upd on memberships for update using (my_role(org_id) = 'owner' and user_id <> auth.uid()) with check (role <> 'owner');
create policy manage_del on memberships for delete using (my_role(org_id) = 'owner' and user_id <> auth.uid());
create policy read on notifications for select using (my_role(org_id) is not null);
create policy upd on notifications for update using (my_role(org_id) is not null);
create policy submit on leads for insert with check (true);

-- column-level protection (RLS cannot restrict columns)
revoke update on organizations from anon, authenticated;
grant update (name, base_currency, country, dual_approval_over, po_tolerance_pct) on organizations to authenticated;
revoke update on profiles from anon, authenticated;
grant update (full_name, current_org) on profiles to authenticated;
revoke update on payments from anon, authenticated;
grant update (reconciled_at) on payments to authenticated;
revoke update on notifications from anon, authenticated;
grant update (read_by) on notifications to authenticated;

-- ---------------------------------------------------------------- storage (private bucket, path = <org_id>/<file>)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('documents','documents', false, 5242880, array['application/pdf','image/png','image/jpeg','image/webp'])
on conflict (id) do nothing;
create policy docs_read on storage.objects for select using (bucket_id = 'documents' and public.my_role(((storage.foldername(name))[1])::uuid) is not null);
create policy docs_write on storage.objects for insert with check (bucket_id = 'documents' and public.my_role(((storage.foldername(name))[1])::uuid) in ('owner','admin','approver','member'));
create policy docs_delete on storage.objects for delete using (bucket_id = 'documents' and public.my_role(((storage.foldername(name))[1])::uuid) in ('owner','admin'));
