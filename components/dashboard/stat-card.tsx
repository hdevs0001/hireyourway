import { TrendingDown, TrendingUp, type LucideIcon } from 'lucide-react'

import { CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { OverviewStat } from '@/types/dashboard'
import { LiftCard } from './lift-card'

interface StatCardProps {
  label: string
  icon: LucideIcon
  stat: OverviewStat
}

export function StatCard({ label, icon: Icon, stat }: StatCardProps) {
  const { value, trend } = stat

  return (
    <LiftCard>
      <CardContent className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-[#6B6880]">{label}</span>
          <span className="flex size-10 items-center justify-center rounded-xl bg-[#ECE9FF] text-[#5B4BFF]">
            <Icon className="size-5" aria-hidden="true" />
          </span>
        </div>
        <div className="flex items-end justify-between gap-2">
          <span className="font-heading text-4xl font-bold tracking-tight text-[#17142B] tabular-nums">
            {value.toLocaleString('en')}
          </span>
          {trend !== undefined && (
            <span
              className={cn(
                'inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold',
                trend >= 0
                  ? 'bg-[#DCF3E6] text-[#157A4F]'
                  : 'bg-[#FCE4E5] text-[#B5303A]',
              )}
            >
              {trend >= 0 ? (
                <TrendingUp className="size-3.5" aria-hidden="true" />
              ) : (
                <TrendingDown className="size-3.5" aria-hidden="true" />
              )}
              {Math.abs(trend)}%
              <span className="sr-only">
                {trend >= 0 ? ' increase' : ' decrease'}
              </span>
            </span>
          )}
        </div>
      </CardContent>
    </LiftCard>
  )
}
