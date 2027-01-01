'use client'

import { Loader2, Search, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { PAGE_SIZE_OPTIONS } from '@/hooks/use-list-query'
import { statusLabel } from '@/lib/format'
import { cn } from '@/lib/utils'
import { CANDIDATE_STATUSES, type CandidateStatus } from '@/types/dashboard'
import { PRESSABLE } from './motion'

const ALL = 'ALL'

const STATUS_ITEMS = [
  { value: ALL, label: 'All statuses' },
  ...CANDIDATE_STATUSES.map((status) => ({
    value: status,
    label: statusLabel(status),
  })),
]

const LIMIT_ITEMS = PAGE_SIZE_OPTIONS.map((size) => ({
  value: String(size),
  label: `${size} per page`,
}))

interface ListToolbarProps {
  searchLabel: string
  searchInput: string
  status: CandidateStatus | ''
  limit: number
  hasFilters: boolean
  onSearchChange: (value: string) => void
  onStatusChange: (value: CandidateStatus | '') => void
  onLimitChange: (value: number) => void
  onClear: () => void
  /** Extra filter controls, shown before the status dropdown. */
  filters?: React.ReactNode
  /** Results for the typed search are still on their way. */
  searching?: boolean
}

export function ListToolbar({
  searchLabel,
  searchInput,
  status,
  limit,
  hasFilters,
  onSearchChange,
  onStatusChange,
  onLimitChange,
  onClear,
  filters,
  searching,
}: ListToolbarProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 lg:flex-row',
        // Extra filters carry their own labels and need the full width.
        filters ? 'lg:flex-col xl:flex-row xl:items-end' : 'lg:items-center',
      )}
    >
      <div className="group/search relative min-w-52 flex-1">
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#6B6880] transition duration-200 group-focus-within/search:text-[#5B4BFF] motion-safe:group-focus-within/search:scale-110"
          aria-hidden="true"
        />
        <Input
          type="search"
          value={searchInput}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={searchLabel}
          aria-label={searchLabel}
          className={cn(
            'h-11 rounded-xl pl-10 transition-[border-color,box-shadow] duration-200 [&::-webkit-search-cancel-button]:appearance-none',
            (searchInput || searching) && 'pr-16',
          )}
        />
        <div className="absolute top-1/2 right-2 flex -translate-y-1/2 items-center gap-1">
          {searching && (
            <Loader2
              role="status"
              aria-label="Updating results"
              className="size-4 animate-spin text-[#5B4BFF]"
            />
          )}
          <AnimatePresence>
            {searchInput && (
              <motion.button
                type="button"
                aria-label="Clear search"
                onClick={() => onSearchChange('')}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.15 }}
                className="flex size-8 cursor-pointer items-center justify-center rounded-lg text-[#6B6880] outline-none hover:bg-[#ECE9FF] hover:text-[#17142B] focus-visible:ring-3 focus-visible:ring-[#5B4BFF]/40"
              >
                <X className="size-4" aria-hidden="true" />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        {filters}
        <Select
          items={STATUS_ITEMS}
          value={status === '' ? ALL : status}
          onValueChange={(value) =>
            onStatusChange(
              value === ALL || value === null ? '' : (value as CandidateStatus),
            )
          }
        >
          <SelectTrigger aria-label="Filter by status" className="w-full sm:w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_ITEMS.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          items={LIMIT_ITEMS}
          value={String(limit)}
          onValueChange={(value) => {
            if (value) onLimitChange(Number(value))
          }}
        >
          <SelectTrigger aria-label="Rows per page" className="w-full sm:w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {LIMIT_ITEMS.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {hasFilters && (
          <Button
            variant="ghost"
            onClick={onClear}
            className={cn('group/clear h-11 px-3', PRESSABLE)}
          >
            <X
              aria-hidden="true"
              className="transition-transform duration-200 motion-safe:group-hover/clear:rotate-90"
            />
            Clear filters
          </Button>
        )}
      </div>
    </div>
  )
}
