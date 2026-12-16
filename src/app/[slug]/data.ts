import "server-only";
import { cache } from "react";
import { getStore } from "@/store";
import { isValidSlug } from "@/lib/slug";
import { isSampleId, sampleInvitation } from "@/templates/samples";

/** One store read per request, shared by the page, its metadata and the OG image. */
export const loadInvitation = cache(async (slug: string) => {
  const sample = sampleInvitation(slug);
  if (sample) return sample;
  if (!isValidSlug(slug)) return null;
  return (await getStore()).getBySlug(slug);
});

export const loadGuest = cache(async (invitationId: string, code: string | undefined) => {
  if (!code || !/^[a-z0-9]{4,16}$/.test(code) || isSampleId(invitationId)) return null;
  return (await getStore()).getGuestByCode(invitationId, code);
});
