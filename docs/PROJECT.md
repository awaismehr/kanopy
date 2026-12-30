# Kanopy Project Search

## Goal
A simple internal web app where the Kanopy team can search for and view government and software projects.

## Users
Kanopy team members whose email is on the allowlist. There are no public users and no roles.

## Client brief
- A simple Next.js web app that searches for and displays government and software projects
- Search, a results list, and a detail view for each project
- Sample data or a public source
- Login limited to an allowlist of team member emails. Nobody else gets in.

## Stack
Installed versions as of 2026-12-30. Parts marked – are added by later tasks.

| Part | Choice | Installed | Latest on npm |
| --- | --- | --- | --- |
| Framework | Next.js App Router | 16.5.3 | 16.5.3 |
| UI runtime | React | 19.3.1 | 19.3.1 |
| Language | TypeScript, strict | 5.9.3 | 7.1.2 (use 5.x, see Assumptions) |
| Styling | Tailwind CSS | 4.3.3 | 4.3.5 |
| Components | shadcn/ui (`shadcn` CLI) | 4.24.1 | 4.24.1 |
| Auth | Better Auth, email and password | 1.7.32 | 1.7.32 |
| Database (auth only) | Neon Postgres, `@neondatabase/serverless` | 1.2.2 | 1.2.2 |
| ORM | Drizzle (`drizzle-orm` / `drizzle-kit`) | 0.45.4 / 0.31.11 | 0.45.4 / 0.31.11 |
| Project data | JSON in `data/projects.json` | – | – |
| Data validation | Zod | 4.6.7 | 4.6.7 |
| Tests | Vitest | 5.1.2 | 5.1.2 |
| Hosting | Vercel | – | – |

Local tools: Node 26.15.1, Bun 1.4.0.

## Environment variables
Names only. Values live in `.env.local` and Vercel, never in the repo.

| Name | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon Postgres connection string |
| `BETTER_AUTH_SECRET` | Better Auth secret, at least 32 random characters |
| `BETTER_AUTH_URL` | Base URL of the app |
| `ALLOWED_EMAILS` | Emails allowed to sign in |
| `SEED_PASSWORD` | Initial password for seeded accounts |

## Assumptions
- Bun is the package manager. Node.js runs the app and the tests.
- TypeScript stays on 5.x: `eslint-config-next` and `typescript-eslint` require a version below 6.1.
- `ALLOWED_EMAILS` is comma-separated and compared trimmed and lowercased.
- Accounts are created by a seed script, because public sign-up is disabled.
- Removing an email from `ALLOWED_EMAILS` blocks access even if the account or session still exists.
- Version one uses sample data in JSON. A public source can replace it behind `lib/projects.ts`.

## Out of scope
- Public sign-up, social login, roles and an admin screen
- Password reset and email sending
- Creating, editing or deleting projects in the app
- Storing project data in Postgres, or live syncing from an external source
