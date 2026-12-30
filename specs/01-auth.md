# 01 Auth

Only people whose email is in `ALLOWED_EMAILS` can use the app. Having an account is not enough.

## Routes
| Route | Access |
| --- | --- |
| `/login`, `/access-denied` | Public |
| `/` (redirects to `/projects`), `/projects`, `/projects/[id]`, `/account` | Protected |
| `/api/auth/*` | Only `POST /sign-in/email` and `POST /sign-out`. The rest return 404, because Better Auth's own endpoints ignore the allowlist. |

## Why public sign-up is disabled
Access is by invitation, so open sign-up would only create unusable accounts. `disableSignUp: true` rejects HTTP and server calls, and there is no sign-up page.

## Allowlist and access helper
- A pure function splits `ALLOWED_EMAILS` on commas, trims, lowercases and drops blanks. Empty or missing denies everyone.
- `evaluateAccess(session, allowlist)` is pure and returns `allowed`, `unauthenticated` or `denied`.
- `requireAccess()` is server-only. It returns the user, or redirects to `/login` or `/access-denied`. If the session lookup fails, it throws.
- Every protected page, Server Action and `lib/projects.ts` function calls it. A check in a layout is not enough.
- Session cookie caching stays off, so each request reads the live session.
- `proxy.ts` only redirects requests with no session cookie to `/login?next=<path>`. It never redirects away from `/login`, which could loop.

## Login flow
1. The form posts through the Better Auth client. A direct server call would skip rate limiting.
2. A `before` hook checks the allowlist. For an unlisted email it hashes the password, to keep timing similar, and returns the standard credentials error.
3. Success goes to `next` if it is a safe internal path, otherwise `/projects`.
4. Credential failures show "Invalid email or password". Rate limiting shows "Too many attempts. Try again shortly."

Rate limits use Better Auth's default (3 sign-ins per 10 seconds per IP, production only), stored in Postgres. The IP comes only from the header Vercel sets.

## Access denied
A user removed while signed in sees "Your account no longer has access" and a sign-out button.

## Accounts and passwords
- `bun run db:seed` creates missing allowlisted accounts with the admin plugin's server-side `createUser`, which works with sign-up disabled. The name is the part before `@`. Nobody gets the admin role.
- `bun run db:seed --reset <email>` restores `SEED_PASSWORD` and deletes that user's sessions in one transaction. It uses Drizzle and Better Auth's password hash, because the admin reset call needs an admin session.
- The script checks its settings before writing and never prints the password. It uses Neon's WebSocket driver for transactions. The app uses the HTTP driver.
- `/account` changes the password through a Server Action that calls `requireAccess()` first.

## Acceptance criteria
- **AUTH-1** Allowlist matching ignores case and surrounding spaces. An empty or missing value denies everyone.
- **AUTH-2** Sign-up fails by HTTP and by server call, creates no user, and has no UI.
- **AUTH-3** Every auth endpoint except sign-in and sign-out returns 404.
- **AUTH-4** A valid login lands on a safe `next` path or `/projects`. External `next` values are ignored.
- **AUTH-5** Wrong password, unknown email, and correct password with an unlisted email return the same status and body, and set no session.
- **AUTH-6** The helper allows a listed user, sends no session to `/login`, sends an unlisted user to `/access-denied`, and never grants access on error.
- **AUTH-7** Every protected page, Server Action and project data function uses the helper.
- **AUTH-8** Once an email is removed, its existing session is blocked on the next request, including password changes.
- **AUTH-9** Seeding creates only allowlisted accounts, changes nothing on a second run, and stops if the allowlist is empty or `SEED_PASSWORD` is not 8 to 128 characters.
- **AUTH-10** Reset changes one allowlisted account and ends its sessions. It refuses unlisted or unknown emails.
- **AUTH-11** Changing a password needs the correct current password and a new one of 8 to 128 characters, and ends other sessions.
- **AUTH-12** After sign-out, protected pages redirect to `/login`.
- **AUTH-13** Without a session cookie, `proxy.ts` redirects protected routes to `/login` and keeps the path in `next`.
- **AUTH-14** In production, a fourth sign-in attempt within 10 seconds is refused with the rate limit message.
