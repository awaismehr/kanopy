import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { authRequest, createTestAuth, PASSWORD } from "@/test/auth";

beforeEach(() => {
  vi.stubEnv("ALLOWED_EMAILS", "listed@example.com, new@example.com");
});
afterEach(() => {
  vi.unstubAllEnvs();
});

describe("AUTH-2 sign-up is disabled", () => {
  const body = { email: "new@example.com", password: PASSWORD, name: "New" };

  test("the server call is rejected and creates no user", async () => {
    const { auth, db } = createTestAuth();
    await expect(auth.api.signUpEmail({ body })).rejects.toMatchObject({
      body: { code: "EMAIL_PASSWORD_SIGN_UP_DISABLED" },
    });
    expect(db.user).toEqual([]);
  });

  test("the HTTP request is rejected and creates no user", async () => {
    const { auth, db } = createTestAuth();
    const response = await auth.handler(authRequest("/sign-up/email", body));
    expect(response.status).toBe(400);
    expect(db.user).toEqual([]);
  });
});

describe("AUTH-5 sign-in", () => {
  async function signIn(body: Record<string, unknown>) {
    const { auth, db, addUser } = createTestAuth();
    await addUser("listed@example.com");
    await addUser("removed@example.com");
    const response = await auth.handler(authRequest("/sign-in/email", body));
    return {
      status: response.status,
      body: await response.text(),
      cookie: response.headers.get("set-cookie"),
      sessions: db.session.length,
    };
  }

  test("a listed user with the right password gets a session", async () => {
    const result = await signIn({
      email: "Listed@Example.com",
      password: PASSWORD,
    });
    expect(result.status).toBe(200);
    expect(result.cookie).toContain("session_token");
    expect(result.sessions).toBe(1);
  });

  const refused = {
    status: 401,
    body: JSON.stringify({
      message: "Invalid email or password",
      code: "INVALID_EMAIL_OR_PASSWORD",
    }),
    cookie: null,
    sessions: 0,
  };

  test.each([
    ["wrong password", { email: "listed@example.com", password: "wrong-one" }],
    ["unknown email", { email: "nobody@example.com", password: PASSWORD }],
    ["unlisted email", { email: "removed@example.com", password: PASSWORD }],
  ])("%s gets the generic refusal", async (_name, body) => {
    expect(await signIn(body)).toEqual(refused);
  });

  test.each([
    ["overlong password", { password: "x".repeat(129) }],
    ["missing password", {}],
    ["wrong field type", { password: "wrong-one", rememberMe: "yes" }],
  ])("%s does not reveal who is listed", async (_name, fields) => {
    const listed = await signIn({ email: "listed@example.com", ...fields });
    const unlisted = await signIn({ email: "nobody@example.com", ...fields });
    expect(listed).toEqual(refused);
    expect(unlisted).toEqual(refused);
  });

  test("spaces around the email do not reveal who is listed", async () => {
    const listed = { email: " listed@example.com ", password: PASSWORD };
    const unlisted = { email: " nobody@example.com ", password: PASSWORD };
    expect(await signIn(listed)).toEqual(refused);
    expect(await signIn(unlisted)).toEqual(refused);
  });

  test("an empty allowlist refuses everyone", async () => {
    vi.stubEnv("ALLOWED_EMAILS", "");
    expect(
      await signIn({ email: "listed@example.com", password: PASSWORD }),
    ).toEqual(refused);
  });
});
