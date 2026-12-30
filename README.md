# Kanopy Project Search

An internal web app where the Kanopy team can search for and view government and software projects. Only people on the email allowlist can sign in.

![The project list, with search, filters and sorting](docs/screenshot.png)

> The projects included in this repository are fictional sample data.

## Features

- **Search** by title, organization, summary or tag
- **Filter and sort** by type, status, date, budget or title
- **Shareable searches:** the search is kept in the URL, so links, reload and the back button all work
- **Project pages** with the full description, budget, dates, location and tags
- **Restricted access:** email and password sign-in, limited to an allowlist, with no public sign-up
- **Accessible and responsive:** works by keyboard and on phone, tablet and desktop screens

## Tech stack

| Part | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19 |
| Language | TypeScript, strict mode |
| Styling | Tailwind CSS 4, shadcn/ui |
| Authentication | Better Auth |
| Database (auth only) | Neon Postgres, Drizzle ORM |
| Project data | JSON file, validated with Zod |
| Tests | Vitest |
| Hosting | Vercel |

## Getting started

### Requirements

- [Bun](https://bun.sh) 1.4 or later
- [Node.js](https://nodejs.org) 24 or later
- A [Neon](https://neon.com) Postgres database. Use a separate branch for development.

### Setup

1. Clone the repository and install the dependencies:

   ```bash
   git clone https://github.com/awaismehr/kanopy.git
   cd kanopy
   bun install
   ```

2. Create a `.env.local` file with the [environment variables](#environment-variables) below.

3. Create the auth tables, then an account for each allowed email. Both commands change the database that `DATABASE_URL` points to, so check it first.

   ```bash
   bun run db:migrate
   bun run db:seed
   ```

4. Start the app and open http://localhost:3000:

   ```bash
   bun run dev
   ```

Sign in with an email from `ALLOWED_EMAILS` and the `SEED_PASSWORD`, then change the password on the Account page.

### Environment variables

| Name | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon Postgres connection string |
| `BETTER_AUTH_SECRET` | Signs session cookies. Generate it with `openssl rand -base64 32`. |
| `BETTER_AUTH_URL` | The app's own address, such as `http://localhost:3000` |
| `ALLOWED_EMAILS` | Comma-separated emails that may sign in |
| `SEED_PASSWORD` | First password for new accounts, 8 to 128 characters. Only the seed script uses it. |

Never commit `.env.local`. Git already ignores it.

## Commands

| Command | What it does |
| --- | --- |
| `bun run dev` | Start the development server |
| `bun run build` | Create a production build |
| `bun run start` | Run the production build |
| `bun run test` | Run the tests. Do not use `bun test`, which starts a different test runner. |
| `bun run typecheck` | Check types |
| `bun run lint` | Run ESLint |
| `bun run db:generate` | Generate a migration after a schema change |
| `bun run db:migrate` | Apply migrations |
| `bun run db:seed` | Create missing accounts for allowed emails |

## Managing access

- **Add someone:** add their email to `ALLOWED_EMAILS`, run `bun run db:seed`, and give them the `SEED_PASSWORD`. Ask them to change it on the Account page.
- **Remove someone:** remove their email from `ALLOWED_EMAILS`. They lose access on their next request, even if they are signed in.
- **Reset a forgotten password:** run `bun run db:seed --reset person@example.com`. This restores the `SEED_PASSWORD` and signs them out everywhere.

On Vercel, changes to `ALLOWED_EMAILS` take effect after you redeploy.

## Updating projects

Edit `data/projects.json`. The rules for each field are in `lib/project-schema.ts`. Invalid data stops the app with an error that names the project, and `bun run test` catches it before you deploy.

## Project structure

```text
app/          Pages and the auth API route
components/   Shared UI components
data/         Project data
docs/         Project brief
drizzle/      Database migrations
lib/          Auth, access checks, search and data access
scripts/      Account seed script
specs/        Specifications and acceptance criteria
test/         Tests and shared test setup
proxy.ts      Early redirect to the login page
```

## Security

- The server checks the session and the allowlist on every protected page and every read of project data.
- Public sign-up is disabled, and only the sign-in and sign-out endpoints are reachable.
- A failed sign-in gives the same message whether or not the email is on the allowlist.
- Repeated sign-in attempts are rate limited in production.
- Session tokens and password hashes are removed from logged database errors.

## Deploying to Vercel

1. Import the repository into Vercel.
2. Set every environment variable except `SEED_PASSWORD`. Use a new `BETTER_AUTH_SECRET`, and set `BETTER_AUTH_URL` to the site's own address.
3. With `DATABASE_URL` pointing to the production database, run `bun run db:migrate` and `bun run db:seed` from your computer.
4. Deploy, then run the manual checks in [`specs/03-testing.md`](specs/03-testing.md).

## Contributing

The [specs](specs) describe how the app should behave, so read the relevant one before changing code. Tests, type check and lint must pass before each commit.

More detail is in the [project brief](docs/PROJECT.md).
