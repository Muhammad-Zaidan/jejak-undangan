import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { checkUpload, CONTENT_TYPE_BY_EXT, mediaPath } from "@/lib/upload";
import { supabaseEnabled } from "@/lib/supabase/server";
import { uploadsDir } from "@/lib/uploads-dir";

/** Step two for the local driver: the bytes land in .data/uploads/<owner>/<file>. */
export async function PUT(req: NextRequest, ctx: RouteContext<"/api/upload/local/[...key]">) {
  if (supabaseEnabled()) return new NextResponse(null, { status: 404 });
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Masuk dulu untuk mengunggah." }, { status: 401 });
  const key = mediaPath((await ctx.params).key);
  if (!key || !key.startsWith(`${user.id}/`)) return NextResponse.json({ error: "Alamat unggahan tidak sah." }, { status: 400 });
  const ext = key.slice(key.lastIndexOf(".") + 1);
  const type = req.headers.get("content-type") ?? "";
  if (CONTENT_TYPE_BY_EXT[ext] !== type && !(ext === "m4a" && type.startsWith("audio/")))
    return NextResponse.json({ error: "Jenis berkas tidak cocok." }, { status: 400 });
  const declared = Number(req.headers.get("content-length"));
  const pre = checkUpload(type, Number.isFinite(declared) && declared > 0 ? declared : 1);
  if (!pre.ok) return NextResponse.json({ error: pre.error }, { status: 413 });
  const bytes = Buffer.from(await req.arrayBuffer());
  const post = checkUpload(type, bytes.length);
  if (!post.ok) return NextResponse.json({ error: post.error }, { status: 413 });
  const file = path.join(uploadsDir(), key);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, bytes);
  return new NextResponse(null, { status: 201 });
}
