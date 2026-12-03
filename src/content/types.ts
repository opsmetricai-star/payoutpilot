import type { ArtKind } from "@/components/site/Art";

export type Link_ = { label: string; href: string };
export type Row = { title: string; body: string; bullets?: string[]; art: ArtKind; eyebrow?: string; href?: string };
export type Item = { title: string; body: string; href?: string; bullets?: string[] };
export type QA = [string, string];

export type Block =
  | { t: "hero"; eyebrow?: string; title: string; body: string; art: ArtKind; cta?: Link_; light?: boolean }
  | { t: "center"; title: string; body: string; cta?: Link_; crumb?: string }
  | { t: "rows"; title?: string; intro?: string; rows: Row[] }
  | { t: "tabs"; title: string; intro: string; tabs: (Row & { label: string })[] }
  | { t: "accordion"; eyebrow?: string; title: string; intro: string; art: ArtKind; items: Item[] }
  | { t: "cards"; eyebrow?: string; title: string; intro?: string; items: Item[]; cols?: 2 | 3 | 4; tone?: "white" | "dark" }
  | { t: "integrations" }
  | { t: "stories"; title?: string; ids?: string[] }
  | { t: "storyGrid" }
  | { t: "stats"; title: string; stats: [string, string][]; note?: string }
  | { t: "smarter" }
  | { t: "standards" }
  | { t: "industries" }
  | { t: "suite" }
  | { t: "oneSuite"; title?: string }
  | { t: "steps" }
  | { t: "cta"; title?: string; body?: string }
  | { t: "faq"; title: string; items: QA[] }
  | { t: "related"; title?: string; links: Item[] }
  | { t: "form"; kind: "demo" | "contact" | "support" | "partner" | "newsletter" | "insider"; title: string; body: string }
  | { t: "links"; title: string; groups: { title: string; items: Item[] }[] }
  | { t: "prose"; html: [string, (string | string[])[]][]; note?: string };

export type Page = { title: string; description: string; blocks: Block[] };
