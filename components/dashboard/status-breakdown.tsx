import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { statusLabel } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { StatusBreakdownItem } from '@/types/dashboard'
import { STATUS_STYLES } from './status-badge'

export function StatusBreakdown({ items }: { items: StatusBreakdownItem[] }) {
  const total = items.reduce((sum, item) => sum + item.count, 0)

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="font-heading text-xl">Candidates by status</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <div
          className="flex h-3 w-full overflow-hidden rounded-full bg-[#F3ECE2]"
          aria-hidden="true"
        >
          {total > 0 &&
            items.map((item) => (
              <div
                key={item.status}
                className={cn('h-full', STATUS_STYLES[item.status].bar)}
                style={{ width: `${(item.count / total) * 100}%` }}
              />
            ))}
        </div>
        <ul className="flex flex-col gap-3">
          {items.map((item) => (
            <li
              key={item.status}
              className="flex items-center justify-between gap-3 text-sm"
            >
              <span className="flex items-center gap-2 text-[#17142B]">
                <span
                  className={cn(
                    'size-3 rounded-full',
                    STATUS_STYLES[item.status].bar,
                  )}
                  aria-hidden="true"
                />
                {statusLabel(item.status)}
              </span>
              <span className="font-semibold text-[#17142B] tabular-nums">
                {item.count}
              </span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}
