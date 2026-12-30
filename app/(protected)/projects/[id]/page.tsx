import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { formatBudget, formatDate, formatLabel } from "@/lib/format";
import { parseQuery, toSearchParams } from "@/lib/project-query";
import { getProject } from "@/lib/projects";

export async function generateMetadata({
  params,
}: PageProps<"/projects/[id]">): Promise<Metadata> {
  const project = await getProject((await params).id);
  return { title: project?.title ?? "Project not found" };
}

export default async function ProjectPage({
  params,
  searchParams,
}: PageProps<"/projects/[id]">) {
  const project = await getProject((await params).id);
  if (!project) notFound();

  const listParams = toSearchParams(parseQuery(await searchParams));
  const details = [
    ["Organization", project.organization],
    ["Location", project.location],
    ["Category", project.category],
    ["Budget", formatBudget(project.budget)],
    ["Start date", formatDate(project.startDate)],
    ["End date", formatDate(project.endDate)],
  ];

  return (
    <article className="grid gap-6">
      <Link
        href={`/projects${listParams}`}
        className="justify-self-start text-sm underline"
      >
        Back to results
      </Link>
      <div className="grid gap-3">
        <h1 className="text-2xl font-semibold">{project.title}</h1>
        <div className="flex flex-wrap gap-2">
          <Badge>{formatLabel(project.status)}</Badge>
          <Badge variant="secondary">{formatLabel(project.type)}</Badge>
        </div>
        <p className="text-muted-foreground">{project.summary}</p>
      </div>
      <dl className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
        {details.map(([label, value]) => (
          <div key={label}>
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-medium">{value}</dd>
          </div>
        ))}
      </dl>
      <section className="grid max-w-prose gap-3">
        <h2 className="font-medium">Description</h2>
        {project.description.split("\n\n").map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </section>
      <section className="grid gap-3">
        <h2 className="font-medium">Tags</h2>
        <ul className="flex flex-wrap gap-2">
          {project.tags.map((tag) => (
            <li key={tag}>
              <Badge variant="outline">{tag}</Badge>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
