import path from "node:path";
import { describe, expect, it } from "vitest";
import { localDataFile } from "./data-file";

describe("localDataFile", () => {
  it("uses LOCAL_DATA_FILE when set", () => {
    expect(localDataFile({ LOCAL_DATA_FILE: "/srv/db.json", VERCEL: "1" }, "/app")).toBe("/srv/db.json");
  });
  it("keeps data in the project's .data folder on a normal machine", () => {
    expect(localDataFile({}, "/app")).toBe(path.join("/app", ".data", "db.json"));
  });
  it("writes to /tmp on Vercel, where the project folder is read-only", () => {
    expect(localDataFile({ VERCEL: "1" }, "/var/task")).toBe("/tmp/jejak-undangan/db.json");
  });
});
