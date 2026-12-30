import { redirect } from "next/navigation";
import { requireAccess } from "@/lib/access";

export default async function HomePage() {
  await requireAccess();
  redirect("/projects");
}
