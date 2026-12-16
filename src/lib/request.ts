import { NextResponse } from "next/server";
import { RateLimiter, type ApiResult } from "./public-api";

const limiter = new RateLimiter(12, 60_000);

export function clientKey(req: Request) {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
}

export function limited(req: Request, scope: string) {
  return !limiter.hit(`${scope}:${clientKey(req)}`);
}

export const tooMany = () => NextResponse.json({ error: "Terlalu sering. Coba lagi sebentar lagi." }, { status: 429 });

export const send = (r: ApiResult) => NextResponse.json(r.body, { status: r.status });

export async function jsonBody(req: Request): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    return null;
  }
}
