import { describe, expect, test } from "vitest";
import { isAllowedEmail, parseAllowedEmails } from "@/lib/allowlist";

describe("AUTH-1 parseAllowedEmails", () => {
  test("splits on commas, trims and lowercases", () => {
    expect(parseAllowedEmails(" Ana@Example.com , bo@example.com")).toEqual([
      "ana@example.com",
      "bo@example.com",
    ]);
  });

  test("drops blank entries and duplicates", () => {
    expect(parseAllowedEmails("a@example.com,, ,A@example.com,")).toEqual([
      "a@example.com",
    ]);
  });

  test.each([undefined, "", "   ", ",", " , "])("%j allows nobody", (raw) => {
    expect(parseAllowedEmails(raw)).toEqual([]);
  });
});

describe("AUTH-1 isAllowedEmail", () => {
  const allowed = ["ana@example.com"];

  test("ignores case and surrounding spaces", () => {
    expect(isAllowedEmail(" ANA@example.com ", allowed)).toBe(true);
  });

  test("rejects unlisted, partial and blank emails", () => {
    expect(isAllowedEmail("bo@example.com", allowed)).toBe(false);
    expect(isAllowedEmail("ana@example.com.evil.test", allowed)).toBe(false);
    expect(isAllowedEmail("na@example.com", allowed)).toBe(false);
    expect(isAllowedEmail("", allowed)).toBe(false);
  });

  test("an empty allowlist denies everyone", () => {
    expect(isAllowedEmail("ana@example.com", [])).toBe(false);
    expect(isAllowedEmail("", [])).toBe(false);
  });
});
