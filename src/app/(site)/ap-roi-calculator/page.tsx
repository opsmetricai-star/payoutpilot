import type { Metadata } from "next";
import { Cta, Stories, renderBlock } from "@/components/site/Blocks";
import { Calculator } from "./Calculator";

export const metadata: Metadata = { title: "AP automation ROI calculator", description: "Estimate savings from automating accounts payable." };

export default function Page() {
  return (
    <>
      <section className="px-6 pb-10 pt-12 text-center"><h1 className="h-hero">AP Automation ROI Calculator</h1><p className="lead mx-auto mt-5 max-w-2xl">Calculate your savings from your own volume and costs.</p></section>
      <Calculator />
      <p className="wrap mt-6 text-sm text-muted">Disclaimer: illustrative, good-faith estimates based entirely on the figures you enter. Not a guarantee or financial advice. Formula: invoices × minutes × reduction × hourly cost, plus avoided errors, less plan price.</p>
      <Stories title="See where teams look for returns" />
      {renderBlock({ t: "faq", title: "Common questions about AP automation ROI", items: [["What is the ROI of AP automation?", "Value recovered relative to the cost of the tool: time, fewer errors and better timing."], ["How much time does it save?", "It depends on your current process. Time a sample of invoices before and after."], ["What metrics matter?", "Cycle time, cost per invoice, exception rate and on-time payments."], ["What is not captured here?", "Discounts, fraud avoided and switching effort."]] }, 1)}
      <Cta />
    </>
  );
}
