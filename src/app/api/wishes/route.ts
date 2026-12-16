import { getStore } from "@/store";
import { listWishes, postWish } from "@/lib/public-api";
import { jsonBody, limited, send, tooMany } from "@/lib/request";

export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("invitationId");
  return send(await listWishes(await getStore(), id));
}

export async function POST(req: Request) {
  if (limited(req, "wish")) return tooMany();
  return send(await postWish(await getStore(), await jsonBody(req)));
}
