import { HireYourWayLoader } from '@/components/ui/hireyourway-loader'

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  // Reserves about the height of the rows to come, to limit layout shift.
  return (
    <div style={{ minHeight: `${rows * 5}rem` }} className="flex flex-col justify-center">
      <HireYourWayLoader message="Loading your data" />
    </div>
  )
}
