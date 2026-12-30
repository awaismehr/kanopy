# 03 Testing

## Vitest setup
- Run with `bun run test` (`vitest run`). Do not use `bun test`, which starts Bun's own runner.
- Tests run in the Node environment. There are no component tests, so jsdom is not needed.
- Tests are in `test/` as `*.test.ts`, in folders that match the code: `lib/allowlist.ts` is tested by `test/lib/allowlist.test.ts`. Shared setup is also in `test/`. `vite-tsconfig-paths` resolves the `@/` alias.
- `server-only` is aliased to an empty module, because it throws outside Next.js.
- Never weaken or delete a test to make it pass.

## Keeping tests away from Neon
- Bun loads `.env.local` by itself, so the real `DATABASE_URL` could reach Vitest. The setup file overwrites all five env vars with fake values, and `DATABASE_URL` points to an unreachable local address.
- The auth config is a factory that takes its database. Tests pass Better Auth's in-memory adapter.
- Seed logic takes its database actions as arguments, so tests use the in-memory adapter or fakes.

## Coverage
**Auto** is Vitest. **Manual** is a browser or terminal check against a Neon development branch.

| Criterion | Test | How it is checked |
| --- | --- | --- |
| AUTH-1 | Auto | Parsing and matching: case, spaces, blanks, empty, missing |
| AUTH-2 | Auto + manual | Server call and HTTP request both fail with no user created. No sign-up link in the UI. |
| AUTH-3 | Auto | Route handler: two endpoints pass, others return 404, including `/change-password` and `/admin/*` |
| AUTH-4 | Auto + manual | Safe path function. Real login in the browser. |
| AUTH-5 | Auto + manual | Compare status, body and cookies for the three cases. Check the message on screen. |
| AUTH-6 | Auto | Pure function, plus `requireAccess()` with a mocked session and redirect |
| AUTH-7 | Auto + manual | Project functions and the password action stop when the helper refuses. Open each page signed out. |
| AUTH-8 | Auto + manual | Same session, changed allowlist. Remove an email while signed in, then reload. |
| AUTH-9 | Auto + manual | Two runs, unlisted emails, bad settings. Run twice on the development branch. |
| AUTH-10 | Auto + manual | Refusals and the chosen account, using fakes. Real reset, then the old session fails. |
| AUTH-11 | Auto + manual | Wrong current password, length limits, other sessions ended. Real change in two browsers. |
| AUTH-12 | Manual | Sign out, then open a protected URL and use the back button |
| AUTH-13 | Auto | `proxy()` with and without a session cookie |
| AUTH-14 | Manual | Four quick attempts on the Vercel deployment |
| PROJ-1 | Auto | Validate the real JSON: count, ids, mix |
| PROJ-2 | Auto | One invalid sample per rule |
| PROJ-3 | Auto | Each field, several words, case, partial words, no match in `description` |
| PROJ-4 | Auto | Each filter alone, together and with search |
| PROJ-5 | Auto | Each sort, ties, input not changed |
| PROJ-6 | Auto | Missing, invalid, repeated and overlong params |
| PROJ-7 | Manual | Reload, open the URL in a new tab, use back and forward |
| PROJ-8 | Manual | Compare the list with the JSON |
| PROJ-9 | Manual | Open from a filtered list, then go back |
| PROJ-10 | Auto + manual | `getProject` returns nothing for an unknown `id`. Check the page. |
| PROJ-11 | Manual | Slow network, temporary empty data, a search with no match, a broken development `DATABASE_URL` |
| PROJ-12 | Manual | Browser device tools at three widths |
| PROJ-13 | Manual | Complete login, search, detail and sign-out by keyboard |

Pages with loading states start streaming early, so a not found page or redirect can return HTTP 200. Manual checks look at what appears, not the status code.
