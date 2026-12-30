/**
 * Describes an error for logs. Drizzle puts query params in its messages, and
 * those can hold session tokens and password hashes.
 */
export function describeError(error: unknown): string {
  if (!(error instanceof Error)) return "Unknown error";
  const message = error.message.split("\nparams:")[0];
  return error.cause instanceof Error
    ? `${message} (${describeError(error.cause)})`
    : message;
}
