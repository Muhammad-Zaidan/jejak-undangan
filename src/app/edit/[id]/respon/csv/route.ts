import { NextResponse, type NextRequest } from "next/server";
import { getStore } from "@/store";
import { getCurrentUser } from "@/lib/auth";
import { ownedInvitation } from "@/lib/owner";
import { responsesCsv } from "@/lib/manage";

export async function GET(_: NextRequest, ctx: RouteContext<"/edit/[id]/respon/csv">) {
  const { id } = await ctx.params;
  const store = await getStore();
  const inv = await ownedInvitation(store, await getCurrentUser(), id);
  if (!inv) return new NextResponse(null, { status: 404 });
  const [rsvps, guests] = await Promise.all([store.listRsvps(id), store.listGuests(id)]);
  return new NextResponse(responsesCsv(rsvps, guests), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="konfirmasi-${inv.slug}.csv"`,
      "cache-control": "no-store",
    },
  });
}
