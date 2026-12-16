import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { checkUpload, objectKey, type SignedUpload } from "@/lib/upload";
import { supabaseAdmin, supabaseEnabled } from "@/lib/supabase/server";

const Body = z.object({ type: z.string().max(100), size: z.number() });

/** Step one of an upload: check type and size, hand back where to PUT the bytes. */
export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Masuk dulu untuk mengunggah." }, { status: 401 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Permintaan tidak lengkap." }, { status: 400 });
  const check = checkUpload(parsed.data.type, parsed.data.size);
  if (!check.ok) return NextResponse.json({ error: check.error }, { status: 400 });
  const key = objectKey(user.id, check.ext);
  const headers = { "content-type": parsed.data.type };

  if (supabaseEnabled()) {
    const bucket = supabaseAdmin().storage.from("media");
    const { data, error } = await bucket.createSignedUploadUrl(key);
    if (error || !data) return NextResponse.json({ error: "Penyimpanan berkas belum siap." }, { status: 502 });
    const body: SignedUpload = { method: "PUT", url: data.signedUrl, headers, publicUrl: bucket.getPublicUrl(key).data.publicUrl };
    return NextResponse.json(body);
  }
  const body: SignedUpload = { method: "PUT", url: `/api/upload/local/${key}`, headers, publicUrl: `/media/${key}` };
  return NextResponse.json(body);
}
