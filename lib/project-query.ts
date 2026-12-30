import { type Project, STATUSES, TYPES } from "./project-schema";

const MAX_SEARCH_LENGTH = 100;

export const SORTS = [
  "newest",
  "ending",
  "budget-high",
  "budget-low",
  "title",
] as const;

type Sort = (typeof SORTS)[number];

export type ProjectQuery = {
  q: string;
  type?: Project["type"];
  status?: Project["status"];
  sort: Sort;
};

export type SearchParams = Record<string, string | string[] | undefined>;

function pick<T extends string>(
  options: readonly T[],
  value: string | undefined,
): T | undefined {
  return options.find((option) => option === value);
}

/** Reads the query from the URL. Invalid values use the default. */
export function parseQuery(params: SearchParams): ProjectQuery {
  const first = (name: string) => {
    const value = params[name];
    return Array.isArray(value) ? value[0] : value;
  };
  return {
    q: (first("q") ?? "").trim().slice(0, MAX_SEARCH_LENGTH).trim(),
    type: pick(TYPES, first("type")),
    status: pick(STATUSES, first("status")),
    sort: pick(SORTS, first("sort")) ?? "newest",
  };
}

/** The reverse of parseQuery, for links. Returns "" when all is default. */
export function toSearchParams({ q, type, status, sort }: ProjectQuery) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (type) params.set("type", type);
  if (status) params.set("status", status);
  if (sort !== "newest") params.set("sort", sort);
  return params.size > 0 ? `?${params}` : "";
}

const comparators: Record<Sort, (a: Project, b: Project) => number> = {
  newest: (a, b) => compareText(b.startDate, a.startDate),
  ending: (a, b) => compareText(a.endDate, b.endDate),
  "budget-high": (a, b) => b.budget - a.budget,
  "budget-low": (a, b) => a.budget - b.budget,
  title: () => 0, // The tie-break below already sorts by title.
};

function compareText(a: string, b: string): number {
  return a.localeCompare(b, "en");
}

function matchesSearch(project: Project, words: string[]): boolean {
  const { title, organization, summary, tags } = project;
  const fields = [title, organization, summary, ...tags].map((field) =>
    field.toLowerCase(),
  );
  return words.every((word) => fields.some((field) => field.includes(word)));
}

export function queryProjects(
  projects: readonly Project[],
  { q, type, status, sort }: ProjectQuery,
): Project[] {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  return projects
    .filter(
      (project) =>
        (!type || project.type === type) &&
        (!status || project.status === status) &&
        matchesSearch(project, words),
    )
    .sort(
      (a, b) =>
        comparators[sort](a, b) ||
        compareText(a.title, b.title) ||
        compareText(a.id, b.id),
    );
}
