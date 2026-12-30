import { DrizzleQueryError } from "drizzle-orm";
import { afterEach, expect, test, vi } from "vitest";
import { authRequest, createTestAuth, PASSWORD } from "@/test/auth";
import { describeError } from "@/lib/safe-error";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

test("describeError drops query params but keeps the cause", () => {
  const error = new DrizzleQueryError(
    "update account set password = $1",
    ["secret-hash"],
    new Error("connection refused"),
  );
  const text = describeError(error);
  expect(text).not.toContain("secret-hash");
  expect(text).toContain("update account");
  expect(text).toContain("connection refused");
});

test("describeError handles plain errors and other values", () => {
  expect(describeError(new Error("ALLOWED_EMAILS is empty"))).toBe(
    "ALLOWED_EMAILS is empty",
  );
  expect(describeError("text that might be secret")).toBe("Unknown error");
});

test("a failed session lookup does not log the session token", async () => {
  vi.stubEnv("ALLOWED_EMAILS", "listed@example.com");
  const { auth, db, addUser } = createTestAuth();
  await addUser("listed@example.com");
  const response = await auth.handler(
    authRequest("/sign-in/email", {
      email: "listed@example.com",
      password: PASSWORD,
    }),
  );
  const cookie = response.headers.get("set-cookie")!.split(";")[0];
  const token = String(db.session[0].token);

  const logged: unknown[] = [];
  for (const method of ["log", "info", "warn", "error"] as const) {
    vi.spyOn(console, method).mockImplementation((...args) => {
      logged.push(...args);
    });
  }
  Object.defineProperty(db, "session", {
    get() {
      throw new DrizzleQueryError("select", [token], new Error("no network"));
    },
  });

  await expect(
    auth.api.getSession({ headers: new Headers({ cookie }) }),
  ).rejects.toThrow();
  const output = logged
    .map((item) => (item instanceof Error ? item.message : String(item)))
    .join("\n");
  expect(output).toContain("no network");
  expect(output).not.toContain(token);
});
