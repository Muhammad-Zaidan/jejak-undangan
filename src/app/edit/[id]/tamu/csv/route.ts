import { NextResponse, type NextRequest } from "next/server";
import { getStore } from "@/store";
import { getCurrentUser } from "@/lib/auth";
import { ownedInvitation } from "@/lib/owner";
import { guestLink, guestsCsv } from "@/lib/manage";
import { siteOrigin } from "@/lib/origin";

export async function GET(_: NextRequest, ctx: RouteContext<"/edit/[id]/tamu/csv">) {
  const { id } = await ctx.params;
  const store = await getStore();
  const inv = await ownedInvitation(store, await getCurrentUser(), id);
  if (!inv) return new NextResponse(null, { status: 404 });
  const origin = await siteOrigin();
  const csv = guestsCsv(await store.listGuests(id), (g) => guestLink(origin, inv.slug, g.code));
  return new NextResponse(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="tamu-${inv.slug}.csv"`,
      "cache-control": "no-store",
    },
  });
}
