'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { PRESSABLE } from './motion'

interface PaginationProps {
  page: number
  limit: number
  total: number
  disabled?: boolean
  onPageChange: (page: number) => void
}

export function Pagination({
  page,
  limit,
  total,
  disabled,
  onPageChange,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const from = total === 0 ? 0 : (page - 1) * limit + 1
  const to = Math.min(page * limit, total)
  // Which button to show the spinner on while the next page loads.
  const [direction, setDirection] = useState<'previous' | 'next' | null>(null)
  const go = (next: number, to: 'previous' | 'next') => {
    setDirection(to)
    onPageChange(next)
  }

  return (
    <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
      <p className="text-sm text-[#6B6880]" aria-live="polite">
        Showing <span className="font-semibold text-[#17142B]">{from}</span>
        {'\u2013'}
        <span className="font-semibold text-[#17142B]">{to}</span> of{' '}
        <span className="font-semibold text-[#17142B]">{total}</span>
      </p>
      <nav aria-label="Pagination" className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={disabled || page <= 1}
          onClick={() => go(page - 1, 'previous')}
          className={cn('group/page h-11 px-4', PRESSABLE)}
        >
          {disabled && direction === 'previous' ? (
            <Loader2 className="animate-spin" aria-hidden="true" />
          ) : (
            <ChevronLeft
              aria-hidden="true"
              className="transition-transform motion-safe:group-hover/page:-translate-x-0.5"
            />
          )}
          Previous
        </Button>
        <span className="px-2 text-sm text-[#6B6880]">
          Page {page} of {totalPages}
        </span>
        <Button
          variant="outline"
          size="sm"
          disabled={disabled || page >= totalPages}
          onClick={() => go(page + 1, 'next')}
          className={cn('group/page h-11 px-4', PRESSABLE)}
        >
          Next
          {disabled && direction === 'next' ? (
            <Loader2 className="animate-spin" aria-hidden="true" />
          ) : (
            <ChevronRight
              aria-hidden="true"
              className="transition-transform motion-safe:group-hover/page:translate-x-0.5"
            />
          )}
        </Button>
      </nav>
    </div>
  )
}
