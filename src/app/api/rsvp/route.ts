import { getStore } from "@/store";
import { postRsvp } from "@/lib/public-api";
import { jsonBody, limited, send, tooMany } from "@/lib/request";

export async function POST(req: Request) {
  if (limited(req, "rsvp")) return tooMany();
  return send(await postRsvp(await getStore(), await jsonBody(req)));
}
