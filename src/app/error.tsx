"use client";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return <div className="p-8 text-center"><h1 className="h-mid">Something went wrong</h1><p className="mt-3 text-muted">The page could not load. Check your connection and try again.</p><button className="btn btn-sun mt-6" onClick={reset}>Try again</button></div>;
}
