import type { LucideIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description?: string
  action?: React.ReactNode
  tone?: 'default' | 'error'
  className?: string
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  tone = 'default',
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 px-6 py-14 text-center',
        className,
      )}
    >
      <span
        className={cn(
          'flex size-14 items-center justify-center rounded-2xl',
          tone === 'error'
            ? 'bg-[#FCE4E5] text-[#E5484D]'
            : 'bg-[#ECE9FF] text-[#5B4BFF]',
        )}
      >
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <div className="flex max-w-sm flex-col gap-1">
        <h3 className="font-heading text-lg font-semibold text-[#17142B]">
          {title}
        </h3>
        {description && (
          <p className="text-sm text-pretty text-[#6B6880]">{description}</p>
        )}
      </div>
      {action}
    </div>
  )
}
