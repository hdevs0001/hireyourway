'use client'

import { BrandDots } from "@/components/ui/hireyourway-loader";
import Link from 'next/link'
import { RefreshCw } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { useWidgets } from '@/hooks/use-widgets'
import { cn } from '@/lib/utils'
import { enter } from './motion'

export const widgetLabel = (name: string | null) => name || 'Untitled widget'

interface WidgetSelectProps {
  id: string
  /** Internal Widget.id, or "" when nothing is selected. */
  value: string
  onChange: (value: string) => void
  source: ReturnType<typeof useWidgets>
  disabled?: boolean
  invalid?: boolean
  describedBy?: string
  /** An existing job may stay on an inactive widget. */
  editing?: boolean
}

/** The company's widgets. Inactive ones are listed but cannot be picked. */
export function WidgetSelect({
  id,
  value,
  onChange,
  source: { widgets, error, refresh },
  disabled,
  invalid,
  describedBy,
  editing,
}: WidgetSelectProps) {
  const items = Object.fromEntries(
    (widgets ?? []).map((w) => [w.id, widgetLabel(w.widgetName)]),
  )
  const noneActive = widgets && !widgets.some((w) => w.isActive)
  const loading = !widgets && !error
  const switchedOff =
    !editing && widgets?.some((w) => w.id === value && !w.isActive)

  return (
    <div className="flex flex-col gap-2">
      <Select
        items={items}
        value={value || null}
        onValueChange={(next) => next && onChange(next as string)}
        disabled={disabled || !widgets?.length}
      >
        <SelectTrigger
          id={id}
          className="w-full transition-all"
          aria-invalid={invalid}
          aria-describedby={describedBy}
          aria-busy={loading}
        >
          {loading ? (
            <span className="flex items-center gap-2 text-[#6B6880]">
              <BrandDots />
              Loading widgets…
            </span>
          ) : (
            <motion.span key={value} className="flex min-w-0" {...enter(0, 4)}>
              <SelectValue placeholder="Choose the widget for this job." />
            </motion.span>
          )}
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false} data-lenis-prevent>
          {widgets?.map((widget) => (
            <SelectItem
              key={widget.id}
              value={widget.id}
              disabled={!widget.isActive}
            >
              <span className="max-w-64 truncate">
                {widgetLabel(widget.widgetName)}
              </span>
              <span
                className={cn(
                  'text-xs font-medium',
                  widget.isActive ? 'text-[#157A4F]' : 'text-[#6B6880]',
                )}
              >
                {widget.isActive ? 'Active' : 'Inactive'}
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <AnimatePresence initial={false}>
        {error && !widgets && (
          <motion.div
            key="error"
            role="alert"
            className="flex flex-wrap items-center gap-3 text-sm text-[#B5303A]"
            {...enter(0, 4)}
          >
            Could not load widgets: {error}
            <Button type="button" variant="outline" size="sm" onClick={refresh}>
              <RefreshCw aria-hidden="true" />
              Try again
            </Button>
          </motion.div>
        )}
        {switchedOff && !noneActive && (
          <motion.p
            key="inactive"
            role="alert"
            className="text-sm text-[#B5303A]"
            {...enter(0, 4)}
          >
            This widget is now inactive. Choose an active widget.
          </motion.p>
        )}
        {noneActive && (
          <motion.div
            key="empty"
            role="status"
            className="rounded-xl border border-dashed border-[#E8E1D6] p-4 text-sm"
            {...enter(0, 4)}
          >
            <p className="font-semibold text-[#17142B]">No widgets available</p>
            <p className="text-[#6B6880]">
              {editing
                ? 'Activate or create a widget to move this job.'
                : 'Create an active widget before creating a job.'}
            </p>
            <Link
              href="/dashboard/widgets"
              className="mt-1 inline-block font-medium text-[#5B4BFF] underline-offset-4 hover:underline"
            >
              Go to Widgets
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
