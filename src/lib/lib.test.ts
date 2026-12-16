import { describe, expect, it } from "vitest";
import { normalizePhone } from "./phone";
import { parseGuestCsv } from "./csv";
import { waLink, fillTemplate } from "./wa";
import { slugify, isValidSlug } from "./slug";

describe("normalizePhone", () => {
  it.each([
    ["0812-3456-7890", "6281234567890"],
    ["+62 812 3456 7890", "6281234567890"],
    ["62812.3456.7890", "6281234567890"],
    ["812 3456 7890", "6281234567890"],
    ["(0812) 3456-7890", "6281234567890"],
  ])("%s -> %s", (input, out) => expect(normalizePhone(input)).toBe(out));

  it.each(["", "abc", "123", "+1 (555) 0100"])("rejects %s", (input) => {
    expect(normalizePhone(input)).toBeNull();
  });
});

describe("parseGuestCsv", () => {
  it("reads a header row in any order and case", () => {
    const rows = parseGuestCsv("Nomor HP,Nama,Kelompok\n0812 1111 2222,Budi,Keluarga\n,Siti,");
    expect(rows).toEqual([
      { name: "Budi", phone: "6281211112222", group: "Keluarga" },
      { name: "Siti", phone: null, group: null },
    ]);
  });

  it("treats a file without a header as name,phone,group", () => {
    expect(parseGuestCsv("Pak Andi,081299998888")).toEqual([
      { name: "Pak Andi", phone: "6281299998888", group: null },
    ]);
  });

  it("handles quoted commas, semicolons and blank lines", () => {
    const rows = parseGuestCsv('nama;hp\n"Dr. Rina, Sp.A";0811\n\n"Keluarga ""Pak"" Joko";');
    expect(rows.map((r) => r.name)).toEqual(["Dr. Rina, Sp.A", 'Keluarga "Pak" Joko']);
  });

  it("skips rows without a name", () => {
    expect(parseGuestCsv("nama,hp\n,0812")).toEqual([]);
  });
});

describe("wa", () => {
  it("fills {nama} and {link} and encodes the message", () => {
    const msg = fillTemplate("Halo {nama}, ini undangan kami: {link}", { nama: "Budi", link: "https://x.id/a?to=b1" });
    expect(msg).toBe("Halo Budi, ini undangan kami: https://x.id/a?to=b1");
    expect(waLink("6281211112222", msg)).toBe(
      "https://wa.me/6281211112222?text=" + encodeURIComponent(msg),
    );
  });

  it("opens the contact picker when there is no phone", () => {
    expect(waLink(null, "hai")).toBe("https://wa.me/?text=hai");
    expect(waLink("0812-1111-2222", "hai")).toBe("https://wa.me/6281211112222?text=hai");
  });
});

describe("slug", () => {
  it("slugifies names", () => {
    expect(slugify("Fawaz & Bella")).toBe("fawaz-bella");
    expect(slugify("  Ádi   Sári!! ")).toBe("adi-sari");
  });
  it("validates", () => {
    expect(isValidSlug("fawaz-bella")).toBe(true);
    expect(isValidSlug("ab")).toBe(false);
    expect(isValidSlug("Fawaz")).toBe(false);
    expect(isValidSlug("-a-b-")).toBe(false);
    expect(isValidSlug("edit")).toBe(false);
  });
});
