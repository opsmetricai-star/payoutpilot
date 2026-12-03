"use server";
import { headers } from "next/headers";
import { z } from "zod";
import { aiConfigured, generate } from "@/lib/ai";
import { pages } from "@/content/pages";
import { plans } from "@/lib/plans";

// Best-effort per-instance throttle for the anonymous endpoint.
const hits = new Map<string, number[]>();

export async function askSales(log: { q: string; a: string }[], form: FormData) {
  const q = String(form.get("q") ?? "").trim().slice(0, 300);
  if (!q) return log;
  const reply = (a: string) => [...log.slice(-6), { q, a }];
  if (!aiConfigured()) return reply("The AI assistant is not switched on for this deployment. Please use the contact page and we will reply by email.");
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] ?? "local";
  const recent = (hits.get(ip) ?? []).filter(t => Date.now() - t < 600000);
  if (recent.length >= 10) return reply("That is a lot of questions in a short time. Please try again later.");
  hits.set(ip, [...recent, Date.now()]);
  const facts = Object.entries(pages).filter(([k]) => !k.startsWith("blog/") && !k.includes("customer-stories/")).map(([k, p]) => `/${k}: ${p.title}. ${p.description}`).join("\n");
  const prices = plans.map(p => `${p.name} $${p.price}/month`).join(", ");
  try {
    const out = await generate(z.object({ answer: z.string().max(900) }),
      `You answer questions about the PayoutPilot product using only these facts. If unsure, suggest the contact page. PayoutPilot does not move money.\nPlans: ${prices}; 14-day trial.\n${facts}`,
      [{ text: q }]);
    return reply(out.answer);
  } catch {
    return reply("I could not answer just now. Please try again or use the contact page.");
  }
}
