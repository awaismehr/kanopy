# Kanopy Project Search

Internal Next.js app for searching government and software projects. Read `docs/PROJECT.md` for the brief, stack, env var names and scope.

`AGENTS.md` does not exist yet. If scaffolding creates it, add `@AGENTS.md` as the first line of this file.

## Commands

None of these exist yet (no `package.json`). Remove each mark once the script works.

- `npm run dev`: dev server (not yet)
- `npm run build`: production build (not yet)
- `npm run lint`: ESLint (not yet)
- `npm run typecheck`: `tsc --noEmit` (not yet)
- `npm test`: `vitest run` (not yet)

## Workflow

- `specs/` is the source of truth. Read the relevant spec before writing code.
- If a spec is wrong, tell me and update it before the code.
- One task per commit.
- Type check, lint and tests must pass before each commit.

## Code

- TypeScript strict. No `any`.
- Server Components by default. Add `"use client"` only where interaction needs it.
- Use shadcn/ui before building custom components.
- Access project data only through `lib/projects.ts`. Never import the JSON elsewhere.
- Postgres and Drizzle are for auth only.
- use bun as a package manager. Do not use npm or yarn.

## Docs

- Read the relevant page in `node_modules/next/dist/docs/` before Next.js work.
- Check the current Better Auth docs before auth work. Do not rely on memory.
- Use `proxy.ts`, not `middleware.ts`.

## Testing

- Use Vitest.
- Keep business logic (search, filtering, allowlist checks) in pure functions and test those.
- Never weaken or delete a test to make it pass.

## Security

- Public sign-up stays disabled.
- Check the session and the allowlist on the server for every protected page and data access, including Server Actions and route handlers.
- `proxy.ts` may redirect early, but it is never the only check.
- Never print, log or commit secrets. Do not read `.env.local`.
