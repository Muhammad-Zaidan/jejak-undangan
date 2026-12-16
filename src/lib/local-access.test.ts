import { describe, expect, it } from "vitest";
import { localAccess } from "./local-access";

describe("localAccess", () => {
  it("is open on your own machine with no password", () => {
    expect(localAccess({})).toBe("open");
  });
  it("asks for the password when LOCAL_PASSWORD is set", () => {
    expect(localAccess({ LOCAL_PASSWORD: "x" })).toBe("password");
    expect(localAccess({ LOCAL_PASSWORD: "x", VERCEL: "1" })).toBe("password");
  });
  it("stays shut on a public deploy with no password, so strangers can't edit", () => {
    expect(localAccess({ VERCEL: "1" })).toBe("closed");
  });
});
