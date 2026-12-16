import { describe, expect, it } from "vitest";
import { inviteFace, longDate } from "./face";
import { docFromTemplate } from "@/templates";

describe("inviteFace", () => {
  it("reads the cover's initials, names and date and the theme palette", () => {
    const doc = docFromTemplate("klasik-cat-air")!;
    const f = inviteFace(doc);
    expect(f.initials).toMatch(/^[A-Z]{1,2}$/);
    expect(f.names).toContain("&");
    expect(f.date).toMatch(/^\d{4}-\d{2}-\d{2}/);
    expect(f.palette.bg).toMatch(/^#/);
  });

  it("derives initials from names when the cover has none", () => {
    const f = inviteFace({ root: { props: { title: "Sari dan Bima" } }, content: [] } as never);
    expect(f.initials).toBe("SB");
    expect(f.date).toBeNull();
  });
});

describe("longDate", () => {
  it("formats in Indonesian without shifting the day", () => {
    expect(longDate("2027-06-12")).toBe("12 Juni 2027");
    expect(longDate("bukan")).toBeNull();
  });
});
