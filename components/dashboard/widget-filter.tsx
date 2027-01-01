'use client'

import { RefreshCw } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import type { WidgetFilterOption } from '@/types/dashboard'

const ALL = 'ALL'

export const widgetName = (name: string | null) => name || 'Untitled widget'

const optionLabel = (widget: WidgetFilterOption) =>
  widgetName(widget.widgetName) + (widget.isActive ? '' : ' (inactive)')

const ITEM_CLASS =
  'transition-colors hover:bg-[#ECE9FF]/70 data-selected:bg-[#ECE9FF] data-selected:font-semibold'

interface WidgetFilterProps {
  /** Null until loaded. */
  widgets: WidgetFilterOption[] | null
  failed: boolean
  value: string
  onChange: (widgetId: string) => void
  onRetry: () => void
}

export function WidgetFilter({
  widgets,
  failed,
  value,
  onChange,
  onRetry,
}: WidgetFilterProps) {
  const items = [
    { value: ALL, label: 'All Widgets' },
    ...(widgets ?? []).map((widget) => ({
      value: widget.id,
      label: optionLabel(widget),
    })),
  ]

  return (
    <div className="flex w-full flex-col gap-1.5 sm:w-60">
      <span className="text-xs font-semibold text-[#6B6880]" aria-hidden="true">
        Filter by Widget
      </span>
      {!widgets && !failed ? (
        <Skeleton
          role="status"
          aria-label="Loading widgets"
          className="h-11 w-full rounded-xl bg-[#F3ECE2]"
        />
      ) : (
        <Select
          items={items}
          value={value || ALL}
          onValueChange={(next) =>
            onChange(next === null || next === ALL ? '' : next)
          }
        >
          <SelectTrigger aria-label="Filter by Widget" className="w-full">
            <SelectValue className="min-w-0 truncate" />
          </SelectTrigger>
          {/* Opening below the trigger keeps the open/close animation. */}
          <SelectContent
            alignItemWithTrigger={false}
            data-lenis-prevent
            className="duration-150 motion-reduce:animate-none"
          >
            {items.map((item) => (
              <SelectItem
                key={item.value}
                value={item.value}
                className={ITEM_CLASS}
              >
                <span className="max-w-64 truncate">{item.label}</span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      {failed && (
        <Button
          variant="link"
          onClick={onRetry}
          className="h-auto cursor-pointer justify-start p-0 text-xs text-[#B5303A]"
        >
          <RefreshCw aria-hidden="true" />
          Couldn&apos;t load widgets. Try again
        </Button>
      )}
      {widgets?.length === 0 && (
        <span className="text-xs text-[#6B6880]">
          Your company has no widgets yet.
        </span>
      )}
    </div>
  )
}
