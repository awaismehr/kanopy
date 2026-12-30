import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { authRequest, createTestAuth, PASSWORD } from "@/test/auth";
import * as route from "@/app/api/auth/[...all]/route";

const { getAuth } = vi.hoisted(() => ({ getAuth: vi.fn() }));
vi.mock("@/lib/auth", () => ({ getAuth }));

let testAuth: ReturnType<typeof createTestAuth>;

beforeEach(async () => {
  vi.stubEnv("ALLOWED_EMAILS", "listed@example.com");
  testAuth = createTestAuth();
  getAuth.mockReturnValue(testAuth.auth);
  await testAuth.addUser("listed@example.com");
});
afterEach(() => {
  vi.unstubAllEnvs();
});

const credentials = { email: "listed@example.com", password: PASSWORD };

async function signInCookie() {
  const response = await route.POST(
    authRequest("/sign-in/email", credentials),
  );
  expect(response.status).toBe(200);
  return response.headers.get("set-cookie")!.split(";")[0];
}

describe("AUTH-3 only sign-in and sign-out are reachable", () => {
  test("sign-in and sign-out work", async () => {
    const cookie = await signInCookie();
    expect(testAuth.db.session).toHaveLength(1);

    const response = await route.POST(authRequest("/sign-out", {}, { cookie }));
    expect(response.status).toBe(200);
    expect(testAuth.db.session).toHaveLength(0);
  });

  test.each([
    "/sign-up/email",
    "/change-password",
    "/update-user",
    "/request-password-reset",
    "/admin/create-user",
    "/admin/set-user-password",
    "/sign-in/social",
    "/sign-in/email/",
    "/sign-in/email/extra",
  ])("POST %s returns 404, even with a session", async (path) => {
    const cookie = await signInCookie();
    const response = await route.POST(authRequest(path, {}, { cookie }));
    expect(response.status).toBe(404);
  });

  test.each(["/get-session", "/list-sessions", "/ok", "/sign-in/email"])(
    "GET %s returns 404",
    async (path) => {
      const response = await route.GET(
        new Request(`http://localhost:3000/api/auth${path}`),
      );
      expect(response.status).toBe(404);
    },
  );
});

test("AUTH-2 sign-up over HTTP returns 404 and creates no user", async () => {
  const response = await route.POST(
    authRequest("/sign-up/email", {
      email: "new@example.com",
      password: PASSWORD,
      name: "New",
    }),
  );
  expect(response.status).toBe(404);
  expect(testAuth.db.user).toHaveLength(1);
});
