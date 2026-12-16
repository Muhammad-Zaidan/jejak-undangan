import type { Rsvp } from "./types";

/** A named guest may answer more than once; only their newest answer counts. Anonymous answers all count. */
export function countedRsvps(rsvps: Rsvp[]): Rsvp[] {
  const newestFirst = [...rsvps].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const seen = new Set<string>();
  return newestFirst.filter((r) => {
    if (!r.guestId) return true;
    if (seen.has(r.guestId)) return false;
    seen.add(r.guestId);
    return true;
  });
}

export function tallyRsvps(rsvps: Rsvp[]) {
  const counted = countedRsvps(rsvps);
  const hadir = counted.filter((r) => r.attendance === "hadir");
  return {
    rsvpHadir: hadir.length,
    rsvpTidak: counted.filter((r) => r.attendance === "tidak").length,
    rsvpRagu: counted.filter((r) => r.attendance === "ragu").length,
    pax: hadir.reduce((n, r) => n + r.pax, 0),
  };
}
