import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse, type NextRequest } from "next/server";
import { CONTENT_TYPE_BY_EXT, mediaPath } from "@/lib/upload";
import { uploadsDir } from "@/lib/uploads-dir";

/** Serves local-driver uploads. Names are random and never reused, so they cache forever. */
export async function GET(_: NextRequest, ctx: RouteContext<"/media/[...path]">) {
  const key = mediaPath((await ctx.params).path);
  if (!key) return new NextResponse(null, { status: 404 });
  try {
    const bytes = await readFile(path.join(uploadsDir(), key));
    return new NextResponse(new Uint8Array(bytes), {
      headers: {
        "content-type": CONTENT_TYPE_BY_EXT[key.slice(key.lastIndexOf(".") + 1)],
        "cache-control": "public, max-age=31536000, immutable",
        "x-content-type-options": "nosniff",
      },
    });
  } catch {
    return new NextResponse(null, { status: 404 });
  }
}
