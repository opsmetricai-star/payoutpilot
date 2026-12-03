import { createHmac, timingSafeEqual } from "node:crypto";
import { plans } from "./plans";

/** Verifies the Stripe-Signature header (scheme v1) with a 5 minute replay window. */
export function verifyStripe(body: string, header: string | null, secret: string, now = Date.now()) {
  if (!header) return false;
  const parts = header.split(",").map(p => p.split("="));
  const t = parts.find(p => p[0] === "t")?.[1];
  if (!t || Math.abs(now / 1000 - Number(t)) > 300) return false;
  const expected = createHmac("sha256", secret).update(`${t}.${body}`).digest();
  return parts.some(([k, v]) => k === "v1" && v?.length === 64 && timingSafeEqual(Buffer.from(v, "hex").length === 32 ? Buffer.from(v, "hex") : Buffer.alloc(32), expected));
}

export const planForAmount = (cents: number) => plans.find(p => p.cents === cents)?.id ?? null;
