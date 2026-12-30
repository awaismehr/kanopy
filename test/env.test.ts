import { expect, test } from "vitest";

test("tests use fake settings, never the real ones", () => {
  expect(process.env.DATABASE_URL).toBe(
    "postgresql://test:test@127.0.0.1:1/test",
  );
  expect(process.env.BETTER_AUTH_URL).toBe("http://localhost:3000");
  expect(process.env.BETTER_AUTH_SECRET).toMatch(/^test-only-/);
  expect(process.env.ALLOWED_EMAILS).toBe("");
  expect(process.env.SEED_PASSWORD).toBe("");
});
