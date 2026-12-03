import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/** Refreshes the Supabase session and protects /app and /admin. */
export async function proxy(req: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const login = () => { const to = req.nextUrl.clone(); to.pathname = "/login"; to.search = `?next=${encodeURIComponent(req.nextUrl.pathname + req.nextUrl.search)}`; return NextResponse.redirect(to); };
  if (!url || !key) return login();
  let res = NextResponse.next({ request: req });
  const db = createServerClient(url, key, { cookies: {
    getAll: () => req.cookies.getAll(),
    setAll: list => { list.forEach(c => req.cookies.set(c.name, c.value)); res = NextResponse.next({ request: req }); list.forEach(c => res.cookies.set(c.name, c.value, c.options)); },
  } });
  const { data: { user } } = await db.auth.getUser();
  return user ? res : login();
}

export const config = { matcher: ["/app/:path*", "/admin/:path*", "/onboarding"] };
