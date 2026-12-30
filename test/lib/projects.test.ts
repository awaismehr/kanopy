import { beforeEach, describe, expect, test, vi } from "vitest";
import data from "@/data/projects.json";
import { parseQuery } from "@/lib/project-query";
import { getProject, listProjects } from "@/lib/projects";

const { requireAccess } = vi.hoisted(() => ({ requireAccess: vi.fn() }));
vi.mock("@/lib/access", () => ({ requireAccess }));

beforeEach(() => {
  requireAccess.mockReset().mockResolvedValue({ email: "listed@example.com" });
});

describe("with access", () => {
  test("listProjects applies the query to the sample data", async () => {
    expect(await listProjects(parseQuery({}))).toHaveLength(30);
    const ferries = await listProjects(parseQuery({ q: "ferry" }));
    expect(ferries.map(({ id }) => id)).toEqual(["brackwater-ferry"]);
  });

  test("getProject returns every field of one project", async () => {
    expect(await getProject(data[0].id)).toEqual(data[0]);
  });

  test("PROJ-10 getProject returns nothing for an unknown id", async () => {
    expect(await getProject("no-such-project")).toBeUndefined();
    expect(await getProject("constructor")).toBeUndefined();
  });
});

describe("AUTH-7 when access is refused", () => {
  test("neither function returns data", async () => {
    requireAccess.mockRejectedValue(new Error("redirect:/access-denied"));
    await expect(listProjects(parseQuery({}))).rejects.toThrow("redirect:");
    await expect(getProject(data[0].id)).rejects.toThrow("redirect:");
  });
});
