import type { Metadata } from "next";
import { requireAccess } from "@/lib/access";

export const metadata: Metadata = { title: "Projects" };

export default async function ProjectsPage() {
  await requireAccess();

  return <h1 className="text-xl font-semibold">Projects</h1>;
}
