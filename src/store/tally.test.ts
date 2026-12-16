import { describe, expect, it } from "vitest";
import { tallyRsvps } from "./tally";
import type { Rsvp } from "./types";

const r = (guestId: string | null, attendance: Rsvp["attendance"], pax: number, t: string): Rsvp => ({
  id: `${guestId}-${t}`, invitationId: "i", guestId, name: "x", attendance, pax, message: null, createdAt: `2027-01-01T00:00:0${t}Z`,
});

describe("tallyRsvps", () => {
  it("counts only a named guest's newest answer and every anonymous one", () => {
    const t = tallyRsvps([r("g1", "hadir", 2, "1"), r("g1", "tidak", 0, "2"), r(null, "hadir", 3, "3"), r(null, "ragu", 1, "4")]);
    expect(t).toEqual({ rsvpHadir: 1, rsvpTidak: 1, rsvpRagu: 1, pax: 3 });
  });
});
