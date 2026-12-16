import { NextResponse, type NextRequest } from "next/server";
import { safeNext } from "@/lib/next-path";
import { supabaseEnabled, supabaseServer } from "@/lib/supabase/server";

/** Magic link and Google both land here with ?code=. */
export async function GET(req: NextRequest) {
  const url = req.nextUrl;
  const next = safeNext(url.searchParams.get("lanjut"));
  const code = url.searchParams.get("code");
  if (supabaseEnabled() && code) {
    const sb = await supabaseServer();
    const { error } = await sb.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, url.origin));
  }
  return NextResponse.redirect(new URL(`/masuk?gagal=1&lanjut=${encodeURIComponent(next)}`, url.origin));
}
