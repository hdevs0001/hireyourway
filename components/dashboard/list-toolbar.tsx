'use client'

import { Search, X } from 'lucide-react'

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
}: ListToolbarProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 lg:flex-row',
        // Extra filters carry their own labels and need the full width.
        filters ? 'lg:flex-col xl:flex-row xl:items-end' : 'lg:items-center',
      )}
    >
      <div className="relative min-w-52 flex-1">
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#6B6880]"
          aria-hidden="true"
        />
        <Input
          type="search"
          value={searchInput}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={searchLabel}
          aria-label={searchLabel}
          className="h-11 rounded-xl pl-10"
        />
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
