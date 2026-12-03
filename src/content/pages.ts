import { companyPages } from "./company";
import { productPages } from "./products";
import { solutionPages } from "./solutions";
import { stories } from "./shared";
import type { Page } from "./types";

const storyPages: Record<string, Page> = Object.fromEntries(stories.map(s => [`resources/customer-stories/${s.id}`, {
  title: s.headline, description: `Illustrative scenario: ${s.industry}`, blocks: [
    { t: "center", crumb: "Illustrative scenario — not a real customer", title: s.headline, body: `“${s.quote}”` },
    { t: "cards", title: `${s.org} overview`, cols: 3, items: [["Industry", s.industry], ["Company size", s.size], ["Ledger", s.erp], ["Region", s.region], ["Products used", s.products], ["Status", "Illustrative"]].map(([title, body]) => ({ title, body })) },
    { t: "prose", html: [["The challenge", s.challenge], ["The approach", [s.approach[0], s.approach[1], s.approach[2]]], ["What good looks like", [s.outcome]]] },
    { t: "stories", title: "More scenarios", ids: stories.filter(x => x.id !== s.id).map(x => x.id) }, { t: "cta" },
  ],
} satisfies Page]));

export const pages: Record<string, Page> = { ...productPages, ...solutionPages, ...companyPages, ...storyPages };
