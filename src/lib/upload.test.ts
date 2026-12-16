import { describe, expect, it } from "vitest";
import { checkUpload, mediaPath, objectKey } from "./upload";

const MB = 1024 * 1024;

describe("checkUpload", () => {
  it("accepts photos, songs and clips within their limits", () => {
    expect(checkUpload("image/jpeg", 9 * MB)).toEqual({ ok: true, ext: "jpg" });
    expect(checkUpload("audio/mpeg", 14 * MB)).toEqual({ ok: true, ext: "mp3" });
    expect(checkUpload("video/mp4", 49 * MB)).toEqual({ ok: true, ext: "mp4" });
  });

  it("refuses files over the limit with the limit in the message", () => {
    const r = checkUpload("image/png", 11 * MB);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain("10 MB");
  });

  it("refuses SVG, HTML and unknown types", () => {
    expect(checkUpload("image/svg+xml", 1000).ok).toBe(false);
    expect(checkUpload("text/html", 1000).ok).toBe(false);
    expect(checkUpload("", 1000).ok).toBe(false);
  });

  it("refuses empty files and nonsense sizes", () => {
    expect(checkUpload("image/png", 0).ok).toBe(false);
    expect(checkUpload("image/png", Number.NaN).ok).toBe(false);
  });
});

describe("objectKey and mediaPath", () => {
  it("puts every file under its owner's folder with a random name", () => {
    const a = objectKey("user-1", "jpg");
    expect(a).toMatch(/^user-1\/[A-Za-z0-9_-]{12}\.jpg$/);
    expect(objectKey("user-1", "jpg")).not.toBe(a);
  });

  it("only resolves clean keys", () => {
    expect(mediaPath(["user-1", "abcdefabcdef.jpg"])).toBe("user-1/abcdefabcdef.jpg");
    expect(mediaPath(["..", "db.json"])).toBeNull();
    expect(mediaPath(["user-1", "..", "x.jpg"])).toBeNull();
    expect(mediaPath(["user-1", "a/b.jpg"])).toBeNull();
    expect(mediaPath(["user-1", "x.exe"])).toBeNull();
  });
});
