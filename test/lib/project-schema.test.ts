import { describe, expect, test } from "vitest";
import data from "@/data/projects.json";
import { parseProjects, STATUSES, TYPES } from "@/lib/project-schema";

const valid = {
  id: "harbor-bridge",
  title: "Harbor Bridge",
  type: "government",
  organization: "City of Example",
  category: "Infrastructure",
  status: "active",
  budget: 1_000_000,
  startDate: "2026-01-15",
  endDate: "2027-01-15",
  location: "Example City",
  summary: "Repairs a bridge.",
  description: "First paragraph.\n\nSecond paragraph.",
  tags: ["bridge", "repair"],
};

describe("PROJ-1 sample data", () => {
  const projects = parseProjects(data);

  test("has 30 valid projects with unique ids", () => {
    expect(projects).toHaveLength(30);
    expect(new Set(projects.map((project) => project.id)).size).toBe(30);
  });

  test.each(TYPES)("has at least 10 %s projects", (type) => {
    const matches = projects.filter((project) => project.type === type);
    expect(matches.length).toBeGreaterThanOrEqual(10);
  });

  test.each(STATUSES)("has at least 2 %s projects", (status) => {
    const matches = projects.filter((project) => project.status === status);
    expect(matches.length).toBeGreaterThanOrEqual(2);
  });
});

describe("PROJ-2 validation", () => {
  test("accepts a valid project, including one that lasts a day", () => {
    expect(parseProjects([valid])).toEqual([valid]);
    const oneDay = { ...valid, endDate: valid.startDate };
    expect(parseProjects([oneDay])).toEqual([oneDay]);
  });

  test.each([
    ["title", { title: " " }],
    ["organization", { organization: "" }],
    ["location", { location: "" }],
    ["type", { type: "charity" }],
    ["category", { category: "Sports" }],
    ["status", { status: "paused" }],
    ["budget", { budget: 0 }],
    ["budget", { budget: 10.5 }],
    ["budget", { budget: "100" }],
    ["startDate", { startDate: "15/01/2026" }],
    ["startDate", { startDate: "2026-02-30" }],
    ["endDate", { endDate: "2026-01-14" }],
    ["summary", { summary: "x".repeat(201) }],
    ["description", { description: "One\n\nTwo\n\nThree\n\nFour" }],
    ["tags", { tags: ["one"] }],
    ["tags", { tags: ["1", "2", "3", "4", "5", "6", "7"] }],
    ["tags", { tags: ["Bridge", "repair"] }],
    ["owner", { owner: "unknown field" }],
  ])("rejects a bad %s and names the project", (field, change) => {
    const parse = () => parseProjects([valid, { ...valid, id: "bad-one", ...change }]);
    expect(parse).toThrow(/bad-one/);
    expect(parse).toThrow(new RegExp(field));
  });

  test("rejects an id that is not a lowercase slug", () => {
    expect(() => parseProjects([{ ...valid, id: "Harbor Bridge" }])).toThrow(
      /Harbor Bridge[^]*id/,
    );
  });

  test("rejects a missing id by position, and a repeated id by name", () => {
    expect(() => parseProjects([{ ...valid, id: undefined }])).toThrow(
      /position 1/,
    );
    expect(() => parseProjects([valid, valid])).toThrow(
      /harbor-bridge.*used more than once/,
    );
  });
});
