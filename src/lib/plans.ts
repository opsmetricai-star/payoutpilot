export const plans = [
  { id: "starter", name: "Starter", price: 47, cents: 4700, link: process.env.NEXT_PUBLIC_STRIPE_LINK_STARTER || "https://buy.stripe.com/test_bJe9AT7cYdBH3Fx5NE2Ji00",
    blurb: "For teams replacing spreadsheets and inbox approvals with one payables queue.", ideal: "Ideal for a single entity getting started.",
    limits: { bills: 100, users: 3, entities: 1, ai: 50 } },
  { id: "growth", name: "Growth", price: 57, cents: 5700, link: process.env.NEXT_PUBLIC_STRIPE_LINK_GROWTH || "https://buy.stripe.com/test_aFa8wP7cYdBHgsjgsi2Ji01",
    blurb: "For growing finance teams running payables and payouts across several entities.", ideal: "Ideal when volume and approvers are multiplying.",
    limits: { bills: 500, users: 10, entities: 3, ai: 250 } },
  { id: "scale", name: "Scale", price: 97, cents: 9700, link: process.env.NEXT_PUBLIC_STRIPE_LINK_SCALE || "https://buy.stripe.com/test_3cIeVdgNyeFL2Bt4JA2Ji02",
    blurb: "For multi-entity operations with large payee networks and heavier automation.", ideal: "Ideal for platforms and groups at volume.",
    limits: { bills: 5000, users: 50, entities: 20, ai: 1000 } },
] as const;
export const trialLimits = { bills: 25, users: 3, entities: 1, ai: 20 };
