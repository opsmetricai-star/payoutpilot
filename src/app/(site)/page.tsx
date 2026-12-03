import { Agents, Cta, HomeHero, IntegrationsDark, Marquee, PricingTeaser, ScaleCards, Stats, Stories } from "@/components/site/Blocks";

export default function Home() {
  return (
    <>
      <HomeHero />
      <Marquee />
      <Agents />
      <ScaleCards />
      <IntegrationsDark />
      <Stories />
      <Stats title="What the platform gives you" stats={[["8", "focused AI agents, each with a human review step"], ["13", "weeks of cash forecast from your open obligations"], ["5", "workspace roles to separate duties"]]} note="Product facts, not customer results. We publish outcome figures only once they can be verified." />
      <PricingTeaser />
      <Cta />
    </>
  );
}
