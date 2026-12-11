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
import { CANDIDATE_STATUSES, type CandidateStatus } from '@/types/dashboard'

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
}: ListToolbarProps) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
      <div className="relative flex-1">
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
          className="pl-10"
        />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Select
          items={STATUS_ITEMS}
          value={status === '' ? ALL : status}
          onValueChange={(value) =>
            onStatusChange(
              value === ALL || value === null ? '' : (value as CandidateStatus),
            )
          }
        >
          <SelectTrigger aria-label="Filter by status" className="w-44">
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
          <SelectTrigger aria-label="Rows per page" className="w-36">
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
          <Button variant="ghost" onClick={onClear}>
            <X aria-hidden="true" />
            Clear filters
          </Button>
        )}
      </div>
    </div>
  )
}
