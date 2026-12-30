function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** Parses ALLOWED_EMAILS. Empty or missing returns no emails, which denies everyone. */
export function parseAllowedEmails(raw: string | undefined): string[] {
  const emails = (raw ?? "").split(",").map(normalizeEmail).filter(Boolean);
  return [...new Set(emails)];
}

export function isAllowedEmail(
  email: string,
  allowedEmails: readonly string[],
): boolean {
  return allowedEmails.includes(normalizeEmail(email));
}
