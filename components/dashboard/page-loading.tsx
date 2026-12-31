import { Skeleton } from "@/components/ui/skeleton";

export function PageLoading() {
  return (
    <div role="status" aria-label="Loading">
      <Skeleton className="h-80 rounded-2xl bg-[#F3ECE2]" />
    </div>
  );
}
