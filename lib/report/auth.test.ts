import { describe, expect, it } from "vitest";
import { passwordMatches } from "./auth";

const basic = (user: string, pass: string) => "Basic " + Buffer.from(`${user}:${pass}`).toString("base64");

describe("passwordMatches", () => {
  it("accepts the right password under any user name", () => {
    expect(passwordMatches("s3cret", basic("me", "s3cret"))).toBe(true);
    expect(passwordMatches("s3cret", basic("", "s3cret"))).toBe(true);
  });
  it("keeps colons that are part of the password", () => {
    expect(passwordMatches("a:b:c", basic("me", "a:b:c"))).toBe(true);
  });
  it("rejects a wrong, missing or malformed header", () => {
    expect(passwordMatches("s3cret", basic("me", "s3cre"))).toBe(false);
    expect(passwordMatches("s3cret", basic("me", "s3cret!"))).toBe(false);
    expect(passwordMatches("s3cret", null)).toBe(false);
    expect(passwordMatches("s3cret", "Bearer s3cret")).toBe(false);
    expect(passwordMatches("s3cret", "Basic !!!")).toBe(false);
  });
  it("rejects everything when no password is configured", () => {
    expect(passwordMatches(undefined, basic("me", ""))).toBe(false);
    expect(passwordMatches("", basic("me", ""))).toBe(false);
  });
});
