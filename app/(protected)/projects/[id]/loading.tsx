import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div role="status" className="grid gap-6">
      <span className="sr-only">Loading project…</span>
      <Skeleton className="h-5 w-32" />
      <Skeleton className="h-8 w-64 max-w-full" />
      <Skeleton className="h-32" />
      <Skeleton className="h-40" />
    </div>
  );
}
