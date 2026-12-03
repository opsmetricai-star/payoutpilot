export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2" aria-label="PayoutPilot">
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden><path d="M2 15.5 30 3 20.5 30l-5.8-10.2z" fill="#ffbd01" /><path d="M14.7 19.8 30 3 9.6 17.4z" fill="#e0a300" /></svg>
      <span className={`text-[19px] sm:text-[23px] font-bold italic tracking-[-0.06em] ${light ? "text-white" : "text-ink"}`}>payoutpilot</span>
    </span>
  );
}
