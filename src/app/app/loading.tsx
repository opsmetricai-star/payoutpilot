export default function Loading() {
  return <div role="status" aria-label="Loading" className="grid gap-4">{[0, 1, 2].map(i => <div key={i} className="h-24 animate-pulse rounded-2xl bg-mist" />)}</div>;
}
