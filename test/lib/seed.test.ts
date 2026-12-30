import { beforeEach, describe, expect, test, vi } from "vitest";
import { createTestAuth, PASSWORD } from "@/test/auth";
import { resetAccount, seedAccounts, validateSettings } from "@/lib/seed";

describe("AUTH-9 validateSettings", () => {
  test("returns the allowed emails and the password", () => {
    expect(validateSettings("A@example.com, b@example.com", PASSWORD)).toEqual({
      emails: ["a@example.com", "b@example.com"],
      password: PASSWORD,
    });
  });

  test.each([undefined, "", " , "])("stops on allowlist %j", (allowed) => {
    expect(() => validateSettings(allowed, PASSWORD)).toThrow(
      "ALLOWED_EMAILS is empty",
    );
  });

  test.each([undefined, "", "short-7", "x".repeat(129)])(
    "stops on password %j without printing it",
    (password) => {
      expect(() => validateSettings("a@example.com", password)).toThrow(
        /^SEED_PASSWORD must be 8 to 128 characters$/,
      );
    },
  );

  test("accepts the shortest and longest passwords", () => {
    for (const length of [8, 128]) {
      const password = "x".repeat(length);
      expect(validateSettings("a@example.com", password).password).toBe(
        password,
      );
    }
  });
});

describe("AUTH-9 seedAccounts", () => {
  test("creates each allowed account once, without the admin role", async () => {
    const { auth, db } = createTestAuth();
    const emails = ["ana@example.com", "bo@example.com"];

    expect(await seedAccounts(auth, emails, PASSWORD)).toEqual(emails);
    expect(db.user.map(({ email, name, role }) => [email, name, role])).toEqual(
      [
        ["ana@example.com", "ana", "user"],
        ["bo@example.com", "bo", "user"],
      ],
    );
  });

  test("a second run with a new password changes nothing", async () => {
    const { auth, db } = createTestAuth();
    await seedAccounts(auth, ["ana@example.com"], PASSWORD);
    const before = structuredClone(db);

    expect(
      await seedAccounts(auth, ["ana@example.com"], "another-password"),
    ).toEqual([]);
    expect(db).toEqual(before);
  });

  test("adds only the missing account", async () => {
    const { auth, db } = createTestAuth();
    await seedAccounts(auth, ["ana@example.com"], PASSWORD);
    const emails = ["ana@example.com", "bo@example.com"];

    expect(await seedAccounts(auth, emails, PASSWORD)).toEqual([
      "bo@example.com",
    ]);
    expect(db.user).toHaveLength(2);
  });

  test("other failures are not hidden", async () => {
    const auth = {
      api: { createUser: () => Promise.reject(new Error("database down")) },
    };
    await expect(
      seedAccounts(auth, ["ana@example.com"], PASSWORD),
    ).rejects.toThrow("database down");
  });
});

describe("AUTH-10 resetAccount", () => {
  const settings = { emails: ["ana@example.com"], password: PASSWORD };
  const store = { resetPassword: vi.fn() };

  beforeEach(() => {
    store.resetPassword.mockReset().mockResolvedValue(true);
  });

  test("resets the one listed account, ignoring case", async () => {
    await resetAccount(store, " Ana@Example.com ", settings);
    expect(store.resetPassword).toHaveBeenCalledExactlyOnceWith(
      "ana@example.com",
      PASSWORD,
    );
  });

  test("refuses an unlisted email before touching the database", async () => {
    await expect(
      resetAccount(store, "bo@example.com", settings),
    ).rejects.toThrow("bo@example.com is not in ALLOWED_EMAILS");
    expect(store.resetPassword).not.toHaveBeenCalled();
  });

  test("reports a listed email that has no account", async () => {
    store.resetPassword.mockResolvedValue(false);
    await expect(
      resetAccount(store, "ana@example.com", settings),
    ).rejects.toThrow("ana@example.com has no account");
  });
});
