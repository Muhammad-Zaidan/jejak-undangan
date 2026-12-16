import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { appMode, BROWSER_COOKIE, isBrowserId, newBrowserId, supabaseKeys } from "@/lib/mode";

/**
 * Before owner pages render:
 * - cloud: refresh the Supabase session cookie.
 * - browser: give a first-time visitor their own private account, a random id kept in a cookie for a year.
 */
export async function proxy(request: NextRequest) {
  const mode = appMode();
  if (mode === "browser") return ensureBrowserAccount(request);
  if (mode !== "cloud") return NextResponse.next();

  const { url, anon } = supabaseKeys();
  let response = NextResponse.next({ request });
  const sb = createServerClient(url, anon, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        for (const c of list) request.cookies.set(c.name, c.value);
        response = NextResponse.next({ request });
        for (const c of list) response.cookies.set(c.name, c.value, c.options);
      },
    },
  });
  await sb.auth.getUser();
  return response;
}

function ensureBrowserAccount(request: NextRequest) {
  const have = request.cookies.get(BROWSER_COOKIE)?.value;
  if (isBrowserId(have)) return NextResponse.next();
  const id = newBrowserId();
  request.cookies.set(BROWSER_COOKIE, id);
  const response = NextResponse.next({ request });
  response.cookies.set(BROWSER_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 400 * 86400,
  });
  return response;
}

export const config = {
  matcher: ["/dasbor/:path*", "/edit/:path*", "/checkin/:path*", "/masuk", "/api/upload/:path*"],
};
