import { describe, expect, test } from "vitest";
import {
  parseQuery,
  type ProjectQuery,
  queryProjects,
  toSearchParams,
} from "@/lib/project-query";
import type { Project } from "@/lib/project-schema";

function project(id: string, fields: Partial<Project> = {}): Project {
  return {
    id,
    title: id,
    type: "government",
    organization: "Org",
    category: "Infrastructure",
    status: "active",
    budget: 100,
    startDate: "2026-01-01",
    endDate: "2027-01-01",
    location: "Somewhere",
    summary: "Summary",
    description: "Description",
    tags: ["one", "two"],
    ...fields,
  };
}

const defaults: ProjectQuery = { q: "", sort: "newest" };

function find(projects: Project[], query: Partial<ProjectQuery>) {
  return queryProjects(projects, { ...defaults, ...query }).map(({ id }) => id);
}

describe("PROJ-3 search", () => {
  const projects = [
    project("a", { title: "Harbor Bridge" }),
    project("b", { organization: "Harbor Authority" }),
    project("c", { summary: "Repairs the harbor wall." }),
    project("d", { tags: ["harbor", "boats"] }),
    project("e", {
      description: "harbor",
      location: "Harbor City",
      category: "Transport",
    }),
  ];

  test("covers title, organization, summary and tags, and no other field", () => {
    expect(find(projects, { q: "harbor" }).sort()).toEqual(["a", "b", "c", "d"]);
    expect(find(projects, { q: "transport" })).toEqual([]);
  });

  test("ignores case and matches partial words", () => {
    expect(find(projects, { q: "HARB" }).sort()).toEqual(["a", "b", "c", "d"]);
  });

  test("every word must match, in any field and any order", () => {
    expect(find(projects, { q: "boats  harbor" })).toEqual(["d"]);
    expect(find(projects, { q: "authority org" })).toEqual([]);
    expect(find([project("x", { title: "Bridge" })], { q: "org bridge" })).toEqual(["x"]);
  });

  test("a word does not match across two fields", () => {
    const joined = project("x", { title: "Har", organization: "bor" });
    expect(find([joined], { q: "harbor" })).toEqual([]);
  });

  test("special characters are plain text", () => {
    expect(find(projects, { q: ".*" })).toEqual([]);
  });

  test("an empty search returns everything", () => {
    expect(find(projects, { q: "" })).toHaveLength(5);
  });
});

describe("PROJ-4 filters", () => {
  const projects = [
    project("a", { type: "government", status: "active", title: "Bus" }),
    project("b", { type: "government", status: "planned", title: "Bus" }),
    project("c", { type: "software", status: "active", title: "Bus" }),
    project("d", { type: "software", status: "active", title: "Map" }),
  ];

  test("work alone, together and with search", () => {
    expect(find(projects, { type: "software" })).toEqual(["c", "d"]);
    expect(find(projects, { status: "active" })).toEqual(["a", "c", "d"]);
    expect(find(projects, { type: "government", status: "active" })).toEqual(["a"]);
    expect(find(projects, { type: "software", status: "active", q: "bus" })).toEqual(["c"]);
    expect(find(projects, { type: "software", status: "planned" })).toEqual([]);
  });
});

describe("PROJ-5 sorting", () => {
  const projects = [
    project("a", { title: "Cedar", budget: 200, startDate: "2025-01-01", endDate: "2028-01-01" }),
    project("b", { title: "apple", budget: 300, startDate: "2026-01-01", endDate: "2027-01-01" }),
    project("c", { title: "Birch", budget: 100, startDate: "2024-01-01", endDate: "2026-01-01" }),
  ];

  test.each([
    ["newest", ["b", "a", "c"]],
    ["ending", ["c", "b", "a"]],
    ["budget-high", ["b", "a", "c"]],
    ["budget-low", ["c", "a", "b"]],
    ["title", ["b", "c", "a"]],
  ] as const)("%s", (sort, expected) => {
    expect(find(projects, { sort })).toEqual(expected);
  });

  test.each(["newest", "ending", "budget-high", "budget-low", "title"] as const)(
    "%s breaks ties by title, then id",
    (sort) => {
      const tied = [
        project("z", { title: "Same" }),
        project("m", { title: "Same" }),
        project("y", { title: "Other" }),
      ];
      expect(find(tied, { sort })).toEqual(["y", "m", "z"]);
      expect(find(tied.toReversed(), { sort })).toEqual(["y", "m", "z"]);
    },
  );

  test("leaves the source data unchanged", () => {
    const before = structuredClone(projects);
    find(projects, { sort: "title" });
    expect(projects).toEqual(before);
  });
});

describe("PROJ-6 parseQuery", () => {
  test("reads every param", () => {
    expect(
      parseQuery({ q: " bus ", type: "software", status: "on-hold", sort: "title" }),
    ).toEqual({ q: "bus", type: "software", status: "on-hold", sort: "title" });
  });

  test.each([
    ["missing", {}],
    ["blank", { q: "  ", type: "", status: "", sort: "" }],
    ["invalid", { type: "charity", status: "ACTIVE", sort: "random", page: "2" }],
    ["inherited names", { type: "constructor", sort: "toString" }],
  ])("%s values use the defaults", (_name, params) => {
    expect(parseQuery(params)).toEqual(defaults);
  });

  test("the first value wins when a param repeats", () => {
    expect(parseQuery({ q: ["bus", "map"], type: ["software", "government"] })).toEqual({
      ...defaults,
      q: "bus",
      type: "software",
    });
    expect(parseQuery({ q: [] })).toEqual(defaults);
  });

  test("cuts the search text to 100 characters", () => {
    expect(parseQuery({ q: "x".repeat(500) }).q).toBe("x".repeat(100));
  });
});

describe("PROJ-9 toSearchParams", () => {
  test("leaves out defaults", () => {
    expect(toSearchParams(defaults)).toBe("");
  });

  test("produces a query string that parses back to the same query", () => {
    const query = parseQuery({ q: "a&b c", type: "software", status: "active", sort: "ending" });
    const text = toSearchParams(query);
    expect(text).toMatch(/^\?/);
    expect(parseQuery(Object.fromEntries(new URLSearchParams(text)))).toEqual(query);
  });
});
