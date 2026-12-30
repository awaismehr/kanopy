# Kanopy Project Search

An internal web app for searching government and software projects. Only allowlisted team members can sign in. See `docs/PROJECT.md` for the brief and stack, and `specs/` for how it works.

## Set up
You need Bun, Node.js 24 or later, and a Neon database. Use a separate Neon branch for development.

1. Run `bun install`.
2. Create `.env.local` with the five variables listed in `docs/PROJECT.md`. Generate `BETTER_AUTH_SECRET` with `openssl rand -base64 32`, and set `BETTER_AUTH_URL` to `http://localhost:3000`.
3. Run `bun run db:migrate` to create the auth tables.
4. Run `bun run db:seed` to create the accounts.
5. Run `bun run dev` and open http://localhost:3000.

`db:migrate` and `db:seed` change whichever database `DATABASE_URL` points to. Check it before you run them.

## Manage access
- **Add someone:** add their email to `ALLOWED_EMAILS`, run `bun run db:seed`, then give them the `SEED_PASSWORD`. Ask them to change it on the Account page.
- **Remove someone:** remove their email from `ALLOWED_EMAILS`. Their session stops working on the next request.
- **Reset a forgotten password:** run `bun run db:seed --reset person@example.com`. This restores `SEED_PASSWORD` and signs them out everywhere.

On Vercel, a change to `ALLOWED_EMAILS` only takes effect after you redeploy.

## Deploy to Vercel
1. Import the repository and set every variable except `SEED_PASSWORD`, which only the seed script uses. `BETTER_AUTH_URL` must be the site's own URL.
2. Run `db:migrate` and `db:seed` against the production database.
3. Deploy, then run the manual checks in `specs/03-testing.md`.

## Checks
Run `bun run test`, `bun run typecheck` and `bun run lint` before each commit.
