import { Skeleton } from '@/components/ui/skeleton'

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div
      className="flex flex-col gap-3"
      role="status"
      aria-label="Loading"
      aria-busy="true"
    >
      {Array.from({ length: rows }, (_, index) => (
        <div
          key={index}
          className="flex items-center gap-4 rounded-2xl border border-[#E8E1D6] p-4"
        >
          <Skeleton className="size-10 shrink-0 rounded-full bg-[#F3ECE2]" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-1/3 rounded-full bg-[#F3ECE2]" />
            <Skeleton className="h-3 w-1/2 rounded-full bg-[#F3ECE2]" />
          </div>
          <Skeleton className="hidden h-7 w-24 rounded-full bg-[#F3ECE2] sm:block" />
        </div>
      ))}
      <span className="sr-only">Loading...</span>
    </div>
  )
}
