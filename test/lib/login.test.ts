import { describe, expect, test } from "vitest";
import { safeNextPath, signInErrorMessage } from "@/lib/login";

describe("AUTH-4 safeNextPath", () => {
  test.each([
    "/projects/harbor-bridge",
    "/projects?q=water&type=government",
    "/account",
  ])("keeps the internal path %s", (path) => {
    expect(safeNextPath(path)).toBe(path);
  });

  test.each([
    undefined,
    "",
    "projects",
    "https://evil.test",
    "//evil.test",
    "/\\evil.test",
    "/\t/evil.test",
    "/.//evil.test",
    "javascript:alert(1)",
    "/login",
    "/login?next=/login",
  ])("falls back to /projects for %j", (path) => {
    expect(safeNextPath(path)).toBe("/projects");
  });

  test("uses the first value when next repeats", () => {
    expect(safeNextPath(["/account", "/projects"])).toBe("/account");
  });
});

describe("AUTH-5 signInErrorMessage", () => {
  test("credential failures share one message", () => {
    expect(signInErrorMessage(401)).toBe("Invalid email or password");
  });

  test("rate limiting has its own message", () => {
    expect(signInErrorMessage(429)).toBe(
      "Too many attempts. Try again shortly.",
    );
  });

  test("other failures do not blame the password", () => {
    expect(signInErrorMessage(500)).toBe("Something went wrong. Try again.");
    expect(signInErrorMessage(0)).toBe("Something went wrong. Try again.");
  });
});
