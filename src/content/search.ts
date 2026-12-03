import { pages } from "./pages";

export const searchIndex = [
  { href: "/pricing", title: "Pricing", text: "Plans and costs: Starter, Growth, Scale" },
  { href: "/ap-roi-calculator", title: "AP ROI Calculator", text: "Estimate savings from automation" },
  ...Object.entries(pages).map(([slug, p]) => ({ href: `/${slug}`, title: p.title, text: p.description })),
];
