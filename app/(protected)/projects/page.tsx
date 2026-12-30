import type { Metadata } from "next";
import { Suspense } from "react";
import { parseQuery, toSearchParams } from "@/lib/project-query";
import { ResultCount, Results, ResultsSkeleton } from "./results";
import { SearchForm } from "./search-form";

export const metadata: Metadata = { title: "Projects" };

// Access is checked by listProjects(), inside the Suspense boundaries, so the
// skeleton can show while the session is looked up.
export default async function ProjectsPage({
  searchParams,
}: PageProps<"/projects">) {
  const query = parseQuery(await searchParams);
  const key = toSearchParams(query);

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-xl font-semibold">Projects</h1>
        <p className="text-sm text-muted-foreground">
          Sample data. All projects are fictional.
        </p>
      </div>
      <SearchForm {...query} />
      <section aria-label="Results" className="grid gap-4">
        {/* Stays on the page between searches, so screen readers announce changes. */}
        <div role="status" className="text-sm text-muted-foreground">
          <Suspense key={key} fallback="Loading projects…">
            <ResultCount query={query} />
          </Suspense>
        </div>
        <Suspense key={key} fallback={<ResultsSkeleton />}>
          <Results query={query} />
        </Suspense>
      </section>
    </div>
  );
}
