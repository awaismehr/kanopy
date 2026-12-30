import { z } from "zod";

export const TYPES = ["government", "software"] as const;

export const STATUSES = [
  "planned",
  "active",
  "on-hold",
  "completed",
  "cancelled",
] as const;

const CATEGORIES = [
  "Infrastructure",
  "Health",
  "Education",
  "Transport",
  "Environment",
  "Public Safety",
  "Data",
  "Security",
  "Developer Tools",
  "Finance",
] as const;

const text = z.string().trim().min(1);

const projectSchema = z
  .strictObject({
    id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
    title: text,
    type: z.enum(TYPES),
    organization: text,
    category: z.enum(CATEGORIES),
    status: z.enum(STATUSES),
    /** Whole US dollars. */
    budget: z.int().positive(),
    startDate: z.iso.date(),
    endDate: z.iso.date(),
    location: text,
    summary: text.max(200),
    /** Paragraphs are separated by a blank line. */
    description: text.refine(
      (value) => value.split("\n\n").length <= 3,
      "must have at most three paragraphs",
    ),
    tags: z.array(text.lowercase()).min(2).max(6),
  })
  .refine((project) => project.endDate >= project.startDate, {
    path: ["endDate"],
    message: "must be on or after startDate",
  });

export type Project = z.infer<typeof projectSchema>;

/** Validates the project data. An error names the project it came from. */
export function parseProjects(data: unknown): Project[] {
  const ids = new Set<string>();
  return z.array(z.unknown()).parse(data).map((item, index) => {
    const result = projectSchema.safeParse(item);
    if (!result.success) {
      const id = z.object({ id: z.string() }).safeParse(item).data?.id;
      const name = id ? `"${id}"` : `at position ${index + 1}`;
      throw new Error(
        `Invalid project ${name}:\n${z.prettifyError(result.error)}`,
      );
    }
    const project = result.data;
    if (ids.has(project.id)) {
      throw new Error(`Project id "${project.id}" is used more than once`);
    }
    ids.add(project.id);
    return project;
  });
}
