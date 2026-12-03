import Link from "next/link";
export default function NotFound() {
  return <div className="grid min-h-dvh place-items-center p-6 text-center"><div><h1 className="h-sec">Page not found</h1><p className="lead mt-4">The page you were looking for is not here.</p><Link href="/" className="btn btn-sun mt-8">Back to home</Link></div></div>;
}
