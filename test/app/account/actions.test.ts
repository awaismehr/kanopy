import { inspect } from "node:util";
import { DrizzleQueryError } from "drizzle-orm";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { authRequest, createTestAuth, PASSWORD } from "@/test/auth";
import { changePassword } from "@/app/(protected)/account/actions";

const { getAuth, headers, cookies } = vi.hoisted(() => ({
  getAuth: vi.fn(),
  headers: vi.fn(),
  cookies: vi.fn(),
}));
vi.mock("@/lib/auth", () => ({ getAuth }));
vi.mock("next/headers", () => ({ headers, cookies }));
vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw new Error(`redirect:${path}`);
  },
}));

const EMAIL = "listed@example.com";
const NEW_PASSWORD = "brand-new-password";
let testAuth: ReturnType<typeof createTestAuth>;

beforeEach(async () => {
  vi.stubEnv("ALLOWED_EMAILS", EMAIL);
  testAuth = createTestAuth();
  getAuth.mockReturnValue(testAuth.auth);
  await testAuth.addUser(EMAIL);
});
afterEach(() => {
  vi.unstubAllEnvs();
});

async function signIn(password: string) {
  const response = await testAuth.auth.handler(
    authRequest("/sign-in/email", { email: EMAIL, password }),
  );
  return {
    status: response.status,
    cookie: response.headers.get("set-cookie")?.split(";")[0] ?? "",
  };
}

function submit(cookie: string, currentPassword: string, newPassword: string) {
  const request = new NextRequest("http://localhost", { headers: { cookie } });
  headers.mockResolvedValue(request.headers);
  cookies.mockResolvedValue(request.cookies);
  const form = new FormData();
  form.set("currentPassword", currentPassword);
  form.set("newPassword", newPassword);
  return changePassword(null, form);
}

test("AUTH-11 changes the password and ends other sessions", async () => {
  const here = await signIn(PASSWORD);
  const elsewhere = await signIn(PASSWORD);

  expect(await submit(here.cookie, PASSWORD, NEW_PASSWORD)).toEqual({
    ok: true,
    message: "Password changed. Other sessions were signed out.",
  });

  const session = await testAuth.auth.api.getSession({
    headers: new Headers({ cookie: elsewhere.cookie }),
  });
  expect(session).toBeNull();
  expect((await signIn(PASSWORD)).status).toBe(401);
  expect((await signIn(NEW_PASSWORD)).status).toBe(200);
});

test("AUTH-11 refuses a wrong current password", async () => {
  const { cookie } = await signIn(PASSWORD);
  expect(await submit(cookie, "not-my-password", NEW_PASSWORD)).toEqual({
    ok: false,
    message: "Current password is incorrect",
  });
  expect((await signIn(PASSWORD)).status).toBe(200);
});

test.each(["", "short-7", "x".repeat(129)])(
  "AUTH-11 refuses the new password %j",
  async (newPassword) => {
    const { cookie } = await signIn(PASSWORD);
    expect(await submit(cookie, PASSWORD, newPassword)).toEqual({
      ok: false,
      message: "New password must be 8 to 128 characters",
    });
    expect((await signIn(PASSWORD)).status).toBe(200);
  },
);

test("AUTH-7 refuses a visitor with no session", async () => {
  await expect(submit("", PASSWORD, NEW_PASSWORD)).rejects.toThrow(
    "redirect:/login",
  );
});

test("AUTH-8 refuses a removed user, and the password stays the same", async () => {
  const { cookie } = await signIn(PASSWORD);
  vi.stubEnv("ALLOWED_EMAILS", "someone-else@example.com");
  await expect(submit(cookie, PASSWORD, NEW_PASSWORD)).rejects.toThrow(
    "redirect:/access-denied",
  );

  vi.stubEnv("ALLOWED_EMAILS", EMAIL);
  expect((await signIn(PASSWORD)).status).toBe(200);
});

test("a database failure throws an error that hides the password hash", async () => {
  const { cookie } = await signIn(PASSWORD);
  vi.spyOn(testAuth.auth.api, "changePassword").mockRejectedValue(
    new DrizzleQueryError("update", ["secret-hash"], new Error("no network")),
  );
  const error: unknown = await submit(cookie, PASSWORD, NEW_PASSWORD).catch(
    (thrown) => thrown,
  );
  expect(error).toBeInstanceOf(Error);
  expect(inspect(error, { depth: 10 })).toContain("no network");
  expect(inspect(error, { depth: 10 })).not.toContain("secret-hash");
});
