# 02 Projects

A project is government or software work being delivered. Version one uses 30 fictional projects stored in JSON.

## Data model
| Field | Rule |
| --- | --- |
| `id` | Unique lowercase slug, used in the URL |
| `title`, `organization`, `location` | Non-empty text |
| `type` | `government` or `software` |
| `category` | One of: Infrastructure, Health, Education, Transport, Environment, Public Safety, Data, Security, Developer Tools, Finance |
| `status` | `planned`, `active`, `on-hold`, `completed` or `cancelled` |
| `budget` | Total budget in whole US dollars, above zero |
| `startDate`, `endDate` | Delivery dates as `YYYY-MM-DD`. End is on or after start. |
| `summary` | One sentence, up to 200 characters |
| `description` | One to three short paragraphs |
| `tags` | 2 to 6 lowercase tags |

There are at least 10 projects of each type and 2 of each status. All organizations are invented, and the list page says "Sample data".

## Code structure
- `data/projects.json`: the data
- `lib/project-schema.ts`: Zod schema and types. Invalid data fails with the project's `id`.
- `lib/project-query.ts`: pure functions for URL parsing, search, filters and sorting
- `lib/projects.ts`: server-only `listProjects(query)` and `getProject(id)`. Both call `requireAccess()` first. Nothing else imports the JSON.

## Search, filters and sorting
| Param | Values | Default |
| --- | --- | --- |
| `q` | Text, trimmed and cut to 100 characters | None |
| `type` | One project type | All |
| `status` | One status | All |
| `sort` | `newest` (start date), `ending` (earliest end date), `budget-high`, `budget-low`, `title` | `newest` |

- Search ignores case and covers title, organization, summary and tags. Every word must match somewhere. Partial words count.
- Search and filters combine with AND. Ties sort by title, then `id`.
- Invalid values use the default. If a param repeats, the first value wins.
- The controls are one GET form with a Search button. There is no pagination.

## Views
- **List, `/projects`:** the search form, a result count and the results. Each result shows title, organization, type, category, status, budget, dates, location and summary. The title links to the detail page.
- **Detail, `/projects/[id]`:** every field. The link carries the list's params, so "Back to results" restores the search.

## UI states
| State | Behaviour |
| --- | --- |
| Loading | Skeleton on first load and each new search (Suspense keyed by the query) |
| Empty | The data set has no projects: "No projects yet" |
| No results | "No projects match your search", with a "Clear search" link |
| Not found | Unknown `id`: "Project not found", with a link to the list |
| Error | "Something went wrong", with a "Try again" button and no technical details |

## Accessibility and layout
- No horizontal page scroll from 320 px up.
- Status always has text, never colour alone. The result count is announced to screen readers.
- Dates and budgets use one fixed format (`en-US`, UTC).

## Acceptance criteria
- **PROJ-1** The sample data has 30 valid projects with unique ids and the required mix of types and statuses.
- **PROJ-2** Validation rejects bad data, including an end date before the start date, and names the project.
- **PROJ-3** Search follows the matching rules above across all four fields and no others.
- **PROJ-4** Type and status filters work alone, together and with search.
- **PROJ-5** All five sorts order correctly, break ties consistently and leave the source data unchanged.
- **PROJ-6** URL parsing handles missing, invalid, repeated and overlong values without an error.
- **PROJ-7** Reloading, sharing or going back restores the same search, filters and sort.
- **PROJ-8** The list shows the result count and all listed fields for each project.
- **PROJ-9** The detail page shows every field, and "Back to results" restores the search.
- **PROJ-10** An unknown `id` shows the not found state.
- **PROJ-11** Loading, empty, no results and error states appear as described.
- **PROJ-12** List, detail, login and account pages work at 320, 768 and 1280 px.
- **PROJ-13** Every task can be done by keyboard alone, with visible focus and labelled controls.
