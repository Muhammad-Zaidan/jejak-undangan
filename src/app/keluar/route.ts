import { NextResponse, type NextRequest } from "next/server";
import { LOCAL_COOKIE } from "@/lib/auth";
import { supabaseEnabled, supabaseServer } from "@/lib/supabase/server";

/** POST only, so a link preview can't sign anyone out. */
export async function POST(req: NextRequest) {
  if (supabaseEnabled()) await (await supabaseServer()).auth.signOut();
  const res = NextResponse.redirect(new URL("/", req.nextUrl.origin), 303);
  res.cookies.delete(LOCAL_COOKIE);
  return res;
}
