import { isAPIError } from "better-auth/api";
import { isAllowedEmail, parseAllowedEmails } from "./allowlist";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "./create-auth";

type Settings = { emails: string[]; password: string };

type AccountCreator = {
  api: {
    createUser: (options: {
      body: { email: string; password: string; name: string };
    }) => Promise<unknown>;
  };
};

type PasswordStore = {
  /** Resolves to false if the email has no account. */
  resetPassword: (email: string, password: string) => Promise<boolean>;
};

export function validateSettings(
  allowedEmails: string | undefined,
  password: string | undefined,
): Settings {
  const emails = parseAllowedEmails(allowedEmails);
  if (emails.length === 0) throw new Error("ALLOWED_EMAILS is empty");
  if (
    !password ||
    password.length < MIN_PASSWORD_LENGTH ||
    password.length > MAX_PASSWORD_LENGTH
  ) {
    throw new Error(
      `SEED_PASSWORD must be ${MIN_PASSWORD_LENGTH} to ${MAX_PASSWORD_LENGTH} characters`,
    );
  }
  return { emails, password };
}

/** Creates missing accounts and returns their emails. Existing ones are untouched. */
export async function seedAccounts(
  auth: AccountCreator,
  emails: readonly string[],
  password: string,
): Promise<string[]> {
  const created: string[] = [];
  for (const email of emails) {
    try {
      const name = email.split("@")[0];
      await auth.api.createUser({ body: { email, password, name } });
      created.push(email);
    } catch (error) {
      if (!isExistingUserError(error)) throw error;
    }
  }
  return created;
}

function isExistingUserError(error: unknown): boolean {
  return (
    isAPIError(error) &&
    error.body?.code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL"
  );
}

export async function resetAccount(
  store: PasswordStore,
  email: string,
  { emails, password }: Settings,
): Promise<void> {
  const target = email.trim().toLowerCase();
  if (!isAllowedEmail(target, emails)) {
    throw new Error(`${target} is not in ALLOWED_EMAILS`);
  }
  if (!(await store.resetPassword(target, password))) {
    throw new Error(`${target} has no account. Run the seed without --reset.`);
  }
}
