import { planForAmount, verifyStripe } from "@/lib/stripe";
import { adminClient, adminConfigured } from "@/lib/supabase/server";

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !adminConfigured()) return new Response("Webhook not configured", { status: 503 });
  const body = await req.text();
  if (!verifyStripe(body, req.headers.get("stripe-signature"), secret)) return new Response("Bad signature", { status: 400 });
  const event = JSON.parse(body);
  const o = event.data.object;
  const db = adminClient();
  const seen = await db.from("stripe_events").select("id").eq("id", event.id).maybeSingle();
  if (seen.data) return Response.json({ duplicate: true });
  const fail = (e: { message: string } | null) => { if (e) throw new Error(e.message); };
  const month = () => new Date(Date.now() + 32 * 86400000).toISOString();

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const plan = planForAmount(o.amount_subtotal ?? o.amount_total);
    const org = o.client_reference_id;
    if (o.payment_status === "paid" && plan && /^[0-9a-f-]{36}$/.test(org ?? "")) {
      fail((await db.from("subscriptions").upsert({ org_id: org, plan, status: "active", source: "stripe", stripe_customer_id: o.customer, stripe_subscription_id: o.subscription, current_period_end: o.subscription ? month() : null, updated_at: new Date().toISOString() })).error);
      fail((await db.rpc("notify", { o: org, t: "Plan activated", b: `Your ${plan} plan is active.`, h: "/app/billing" })).error);
    } else console.warn("Stripe checkout not applied", { id: event.id, status: o.payment_status, hasPlan: !!plan, hasRef: !!org });
  } else if (event.type === "invoice.paid") {
    const sub = o.subscription ?? o.parent?.subscription_details?.subscription;
    const end = o.lines?.data?.[0]?.period?.end;
    if (sub) fail((await db.from("subscriptions").update({ status: "active", current_period_end: end ? new Date(end * 1000).toISOString() : month() }).eq("stripe_subscription_id", sub)).error);
  } else if (event.type === "invoice.payment_failed") {
    const sub = o.subscription ?? o.parent?.subscription_details?.subscription;
    if (sub) fail((await db.from("subscriptions").update({ status: "past_due" }).eq("stripe_subscription_id", sub)).error);
  } else if (event.type === "customer.subscription.deleted") {
    fail((await db.from("subscriptions").update({ status: "canceled" }).eq("stripe_subscription_id", o.id)).error);
  }
  // Recorded only after successful processing so Stripe retries failures.
  await db.from("stripe_events").insert({ id: event.id, type: event.type });
  return Response.json({ received: true });
}
