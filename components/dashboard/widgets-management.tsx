'use client'

import { BrandDots } from "@/components/ui/hireyourway-loader";
import { useRef, useState } from 'react'
import { Tabs } from '@base-ui/react/tabs'
import { PanelsTopLeft, Plus } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { useWidgets } from '@/hooks/use-widgets'
import { setWidgetActive, updateWidget } from '@/lib/api'
import { cn } from '@/lib/utils'
import type { UpdateWidgetPayload, WidgetRecord } from '@/types/dashboard'
import { CreateWidgetDialog } from './create-widget-dialog'
import { DataTable, type Column } from './data-table'
import { EmptyState } from './empty-state'
import { ErrorState } from './error-state'
import { PageHeader } from './page-header'
import { TableSkeleton } from './table-skeleton'
import { WidgetDomains } from './widget-domains'
import { WidgetEmbedScript } from './widget-embed-script'

const TABS = [
  { value: 'embed', label: 'Embed Script' },
  { value: 'domains', label: 'Domains & Name' },
] as const

type TabValue = (typeof TABS)[number]['value']

const enter = (delay = 0) => ({
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.25, delay, ease: 'easeOut' as const },
})

const nameOf = (widget: WidgetRecord) => widget.widgetName || 'Untitled widget'

export function WidgetsManagement() {
  const { widgets, error, refresh, save } = useWidgets()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [tab, setTab] = useState<TabValue>('embed')
  const [creating, setCreating] = useState(false)
  const [savingIds, setSavingIds] = useState<ReadonlySet<string>>(new Set())
  // State updates are async; the ref blocks a second change in the same tick.
  const saving = useRef(new Set<string>())

  const selected =
    widgets?.find((widget) => widget.id === selectedId) ?? widgets?.[0]

  /** One change per widget at a time. The screen changes only on success. */
  async function mutate(
    id: string,
    action: () => Promise<WidgetRecord>,
    message: string,
  ) {
    if (saving.current.has(id)) return false
    saving.current.add(id)
    setSavingIds(new Set(saving.current))
    try {
      save(await action())
      toast.success(message)
      return true
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Could not update this widget.',
      )
      // The server may hold something newer than what is on screen.
      void refresh()
      return false
    } finally {
      saving.current.delete(id)
      setSavingIds(new Set(saving.current))
    }
  }

  const columns: readonly Column<WidgetRecord>[] = [
    {
      id: 'name',
      header: 'Name',
      cell: (row) => (
        // The click bubbles to the row, which selects it.
        <button
          type="button"
          aria-pressed={row.id === selected?.id}
          className={cn(
            'block max-w-60 cursor-pointer truncate rounded-md text-left font-medium outline-none focus-visible:ring-3 focus-visible:ring-[#5B4BFF]/40',
            row.id === selected?.id ? 'text-[#4A3BE6]' : 'text-[#17142B]',
          )}
        >
          {nameOf(row)}
        </button>
      ),
    },
    {
      id: 'widgetId',
      header: 'Widget ID',
      cell: (row) => (
        <code className="font-mono text-xs break-all whitespace-normal text-[#6B6880]">
          {row.widgetId}
        </code>
      ),
    },
    {
      id: 'status',
      header: 'Status',
      cell: (row) => (
        <span
          className={cn(
            'inline-flex w-20 justify-center rounded-full px-2.5 py-1 text-xs font-semibold transition-colors duration-200',
            row.isActive
              ? 'bg-[#DCF3E6] text-[#157A4F]'
              : 'bg-[#F3ECE2] text-[#6B6880]',
          )}
        >
          {row.isActive ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      id: 'active',
      header: 'Active',
      cell: (row) => {
        const pending = savingIds.has(row.id)
        return (
          // Toggling must not also select the row.
          <div
            className="inline-flex items-center gap-2"
            onClick={(event) => event.stopPropagation()}
          >
            <Switch
              checked={row.isActive}
              disabled={pending}
              onCheckedChange={(checked) =>
                mutate(
                  row.id,
                  () => setWidgetActive(row.id, checked),
                  `${nameOf(row)} was ${checked ? 'activated' : 'deactivated'}.`,
                )
              }
              aria-label={`${row.isActive ? 'Deactivate' : 'Activate'} ${nameOf(row)}`}
            />
            <span className="inline-flex size-4">
              {pending && (
                <BrandDots label="Saving" />
              )}
            </span>
          </div>
        )
      },
    },
  ]

  const createButton = (
    <Button
      className="h-11 cursor-pointer self-start px-5 hover:-translate-y-0.5 motion-reduce:transform-none sm:self-auto"
      onClick={() => setCreating(true)}
    >
      <Plus aria-hidden="true" />
      Create Widget
    </Button>
  )

  let body: React.ReactNode
  if (!widgets) {
    body = error ? (
      <ErrorState message={error} onRetry={refresh} />
    ) : (
      <TableSkeleton rows={3} />
    )
  } else if (widgets.length === 0) {
    body = (
      <motion.div {...enter()}>
        <EmptyState
          icon={PanelsTopLeft}
          title="No widgets yet"
          description="Create a widget to add your job openings to your own website."
          action={createButton}
        />
      </motion.div>
    )
  } else {
    body = (
      <motion.div {...enter()}>
        <DataTable
          columns={columns}
          rows={widgets}
          getRowKey={(row) => row.id}
          caption="Widgets"
          onRowClick={(row) => setSelectedId(row.id)}
          isSelected={(row) => row.id === selected?.id}
        />
      </motion.div>
    )
  }

  return (
    <>
      <motion.div {...enter()}>
        <PageHeader
          title="Widgets"
          description="Manage your HireYourWay application widgets."
        >
          {createButton}
        </PageHeader>
      </motion.div>

      <motion.div {...enter(0.05)}>
        <Card>
          <CardContent>
            {widgets && error && (
              <p role="status" className="mb-3 text-sm text-[#B5303A]">
                Could not refresh. This list may be out of date.
              </p>
            )}
            {body}
          </CardContent>
        </Card>
      </motion.div>

      {selected && (
        <motion.div {...enter(0.1)}>
          <Card>
            <CardContent>
              <Tabs.Root
                value={tab}
                onValueChange={(value) => setTab(value as TabValue)}
                className="flex flex-col gap-6"
              >
                <Tabs.List className="flex w-full rounded-full bg-[#F3ECE2] p-1 sm:w-fit">
                  {TABS.map(({ value, label }) => (
                    <Tabs.Tab
                      key={value}
                      value={value}
                      className={cn(
                        'relative h-10 flex-1 cursor-pointer rounded-full px-5 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-[#5B4BFF]/40 sm:flex-none',
                        tab === value ? 'text-[#5B4BFF]' : 'text-[#6B6880]',
                      )}
                    >
                      {tab === value && (
                        <motion.span
                          layoutId="widget-tab"
                          className="absolute inset-0 rounded-full bg-white shadow-sm"
                          transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                        />
                      )}
                      <span className="relative">{label}</span>
                    </Tabs.Tab>
                  ))}
                </Tabs.List>

                <AnimatePresence mode="wait" initial={false}>
                  {/* Keyed by widget too, which discards half-typed edits. */}
                  <motion.div
                    key={`${selected.id}-${tab}`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.14 }}
                  >
                    <Tabs.Panel value={tab} className="outline-none">
                      {tab === 'embed' ? (
                        <WidgetEmbedScript widget={selected} />
                      ) : (
                        <WidgetDomains
                          widget={selected}
                          saving={savingIds.has(selected.id)}
                          onUpdate={(changes: UpdateWidgetPayload, message) =>
                            mutate(
                              selected.id,
                              () => updateWidget(selected.id, changes),
                              message,
                            )
                          }
                        />
                      )}
                    </Tabs.Panel>
                  </motion.div>
                </AnimatePresence>
              </Tabs.Root>
            </CardContent>
          </Card>
        </motion.div>
      )}

      <CreateWidgetDialog
        open={creating}
        onOpenChange={setCreating}
        onCreated={(widget) => {
          save(widget)
          setSelectedId(widget.id)
          setTab('embed')
        }}
      />
    </>
  )
}
