import "server-only";
import data from "@/data/projects.json";
import { requireAccess } from "./access";
import { type ProjectQuery, queryProjects } from "./project-query";
import { parseProjects, type Project } from "./project-schema";

const projects = parseProjects(data);

export async function listProjects(query: ProjectQuery): Promise<Project[]> {
  await requireAccess();
  return queryProjects(projects, query);
}

export async function getProject(id: string): Promise<Project | undefined> {
  await requireAccess();
  return projects.find((project) => project.id === id);
}
