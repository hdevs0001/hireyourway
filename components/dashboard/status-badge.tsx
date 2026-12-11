import type { CandidateStatus } from '@/types/dashboard'
import { statusLabel } from '@/lib/format'
import { cn } from '@/lib/utils'

/** Keyed by CandidateStatus so adding a status forces a style here. */
export const STATUS_STYLES: Record<
  CandidateStatus,
  { badge: string; bar: string }
> = {
  NEW: { badge: 'bg-[#ECE9FF] text-[#4A3BE6]', bar: 'bg-[#5B4BFF]' },
  IN_REVIEW: { badge: 'bg-[#FDF0D5] text-[#9A6406]', bar: 'bg-[#F2A93B]' },
  SHORTLISTED: { badge: 'bg-[#DDF3F0] text-[#0B7A6E]', bar: 'bg-[#1FB5A3]' },
  HIRED: { badge: 'bg-[#DCF3E6] text-[#157A4F]', bar: 'bg-[#2FA56E]' },
  REJECTED: { badge: 'bg-[#FCE4E5] text-[#B5303A]', bar: 'bg-[#E5484D]' },
}

export function StatusBadge({
  status,
  className,
}: {
  status: CandidateStatus
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap',
        STATUS_STYLES[status].badge,
        className,
      )}
    >
      {statusLabel(status)}
    </span>
  )
}
