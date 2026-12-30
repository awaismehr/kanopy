# 04 Tasks

Do these in order, one commit each. Before each commit, `bun run typecheck`, `bun run lint` and `bun run test` must pass. Automated tests for a criterion belong in the same commit as its code.

| # | Task | Criteria | Done |
| --- | --- | --- | --- |
| 1 | **Scaffold and Vitest.** See the notes below. Includes one passing test. | Setup for all | ✅ |
| 2 | **Allowlist.** Pure parsing and matching functions. | AUTH-1 | ✅ |
| 3 | **Auth config and database.** Better Auth factory with sign-up disabled, admin plugin and login hook. Drizzle schema and first migration, including the rate limit table. | AUTH-2, AUTH-5 | ✅ |
| 4 | **Auth route handler.** Allow only sign-in and sign-out. Set up rate limiting and the client IP header. | AUTH-2, AUTH-3, AUTH-14 | ✅ |
| 5 | **Access helper.** `evaluateAccess` and `requireAccess`. | AUTH-6, AUTH-8 | ✅ |
| 6 | **Seed script.** Create and `--reset`. | AUTH-9, AUTH-10 | ✅ |
| 7 | **Login, access denied and sign-out.** Safe `next` path, and a protected `/projects` placeholder to land on. | AUTH-4, AUTH-5, AUTH-8, AUTH-12 | ✅ |
| 8 | **Proxy.** `proxy.ts` redirects only. | AUTH-13 | ✅ |
| 9 | **Change password.** `/account` page and Server Action. | AUTH-7, AUTH-8, AUTH-11 | ✅ |
| 10 | **Project schema and sample data.** | PROJ-1, PROJ-2 | ✅ |
| 11 | **Query functions.** URL parsing, search, filters and sorting. | PROJ-3, PROJ-4, PROJ-5, PROJ-6 | ✅ |
| 12 | **Project data access.** `lib/projects.ts`, guarded by the helper. | AUTH-7, PROJ-10 | ✅ |
| 13 | **List page.** Search form, results, and loading, empty, no results and error states. | AUTH-7, PROJ-7, PROJ-8, PROJ-11 | ✅ |
| 14 | **Detail page.** All fields, back link, and loading, not found and error states. | AUTH-7, PROJ-9, PROJ-10, PROJ-11 | ✅ |
| 15 | **Responsive and keyboard pass.** Fix what the checks find on every page. | PROJ-12, PROJ-13 | ✅ |
| 16 | **Deploy and final check.** Deploy to Vercel, run every manual check in `03-testing.md`, and add setup, seeding and access removal steps to the README. | AUTH-14, all manual checks | |

## Notes for task 1
- Vitest needs a `package.json`, so the scaffold and Vitest share the first commit.
- Run `git init`, and make sure `.env.local` is ignored before the first commit.
- `create-next-app` refuses a folder that contains `CLAUDE.md` or `specs/`. Scaffold in a temporary folder and move the files in without overwriting existing ones.
- Use Bun, TypeScript 5.x, Tailwind and shadcn/ui. Add `typecheck` and `test` scripts.
- Put `@AGENTS.md` on the first line of `CLAUDE.md`, and change its commands from `npm` to `bun run`.
- In `docs/PROJECT.md`, fill in the installed versions, change the npm assumption to Bun, and add Zod to the stack.

## Before task 3
You create a Neon project with a separate development branch and fill in `.env.local`. Automated tests do not need it, but migrations, seeding and manual checks do.

## Done means
Every criterion in `01-auth.md` and `02-projects.md` has passed the checks in `03-testing.md`, and `bun run build` succeeds.
