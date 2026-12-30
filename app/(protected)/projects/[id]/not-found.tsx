import Link from "next/link";

export default function ProjectNotFound() {
  return (
    <div className="grid justify-items-start gap-2 py-8">
      <h1 className="text-xl font-semibold">Project not found</h1>
      <Link href="/projects" className="text-sm underline">
        See all projects
      </Link>
    </div>
  );
}
