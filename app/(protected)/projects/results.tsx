import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatBudget, formatDate, formatLabel } from "@/lib/format";
import { type ProjectQuery, toSearchParams } from "@/lib/project-query";
import type { Project } from "@/lib/project-schema";
import { listProjects } from "@/lib/projects";

export async function ResultCount({ query }: { query: ProjectQuery }) {
  const { length } = await listProjects(query);
  return length === 1 ? "1 project" : `${length} projects`;
}

export async function Results({ query }: { query: ProjectQuery }) {
  const projects = await listProjects(query);

  if (projects.length === 0) {
    const isFiltered = query.q || query.type || query.status;
    return isFiltered ? (
      <div className="grid justify-items-start gap-2 py-8">
        <p className="font-medium">No projects match your search</p>
        <Link href="/projects" className="text-sm underline">
          Clear search
        </Link>
      </div>
    ) : (
      <p className="py-8 font-medium">No projects yet</p>
    );
  }

  return (
    <ul className="grid gap-4">
      {projects.map((project) => (
        <li key={project.id}>
          <ProjectCard
            project={project}
            href={`/projects/${project.id}${toSearchParams(query)}`}
          />
        </li>
      ))}
    </ul>
  );
}

function ProjectCard({ project, href }: { project: Project; href: string }) {
  return (
    <Card>
      <CardHeader>
        <h2 className="text-base font-medium">
          <Link href={href} className="underline-offset-4 hover:underline">
            {project.title}
          </Link>
        </h2>
        <p className="text-muted-foreground">
          {project.organization}, {project.location}
        </p>
      </CardHeader>
      <CardContent className="grid gap-3">
        <p>{project.summary}</p>
        <ul aria-label="Details" className="flex flex-wrap gap-2">
          <li>
            <Badge>{formatLabel(project.status)}</Badge>
          </li>
          <li>
            <Badge variant="secondary">{formatLabel(project.type)}</Badge>
          </li>
          <li>
            <Badge variant="outline">{project.category}</Badge>
          </li>
        </ul>
        <p className="text-muted-foreground">
          {formatBudget(project.budget)} · {formatDate(project.startDate)} to{" "}
          {formatDate(project.endDate)}
        </p>
      </CardContent>
    </Card>
  );
}

export function ResultsSkeleton() {
  return (
    <div aria-hidden="true" className="grid gap-4">
      {[1, 2, 3].map((item) => (
        <Skeleton key={item} className="h-44 rounded-xl" />
      ))}
    </div>
  );
}
