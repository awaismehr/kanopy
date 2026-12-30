const DEFAULT_PATH = "/projects";

/** Returns where to go after login, ignoring anything outside this app. */
export function safeNextPath(next: string | string[] | undefined): string {
  const value = Array.isArray(next) ? next[0] : next;
  if (!value?.startsWith("/")) return DEFAULT_PATH;

  // Parse as a browser would, because "/\t/evil.test" resolves to another site.
  const base = "http://internal.invalid";
  if (!URL.canParse(value, base)) return DEFAULT_PATH;
  const { origin, pathname, search } = new URL(value, base);
  if (origin !== base || pathname.startsWith("//") || pathname === "/login") {
    return DEFAULT_PATH;
  }
  return pathname + search;
}

export function signInErrorMessage(status: number): string {
  if (status === 401) return "Invalid email or password";
  if (status === 429) return "Too many attempts. Try again shortly.";
  return "Something went wrong. Try again.";
}
