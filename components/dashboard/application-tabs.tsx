'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Tabs } from '@base-ui/react/tabs'
import { Users } from 'lucide-react'
import { motion } from 'motion/react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useAsyncData } from '@/hooks/use-async-data'
import { homePath, useSession } from '@/hooks/use-session'
import { getCandidates } from '@/lib/api'
import { formatDate, statusLabel } from '@/lib/format'
import {
  CANDIDATE_STATUSES,
  type Candidate,
  type CandidateStatus,
  type StatusBreakdownItem,
} from '@/types/dashboard'
import { DataTable, type Column } from './data-table'
import { EmptyState } from './empty-state'
import { ErrorState } from './error-state'
import { enter } from './motion'
import { PersonCell } from './person-cell'
import { ResumeLink } from './resume-link'
import { StatusBadge } from './status-badge'
import { TableSkeleton } from './table-skeleton'
import { widgetName } from './widget-filter'

const LIMIT = 5
type TabValue = CandidateStatus | 'ALL'
const TABS: readonly TabValue[] = ['ALL', ...CANDIDATE_STATUSES]

const EMPTY: Record<TabValue, string> = {
  ALL: 'No applications have been received yet',
  UNEVALUATED: 'No unevaluated applications',
  INTERVIEWING: 'No applications currently being interviewed',
  PLACED: 'No placed candidates yet',
  REJECTED: 'No rejected applications',
}

// Widget and date are dropped from the table on tablets; phone cards keep them.
const WIDE_ONLY = 'hidden lg:table-cell'

const COLUMNS: readonly Column<Candidate>[] = [
  { id: 'name', header: 'Candidate', cell: (row) => <div className="max-w-56"><PersonCell name={row.name} email={row.email} /></div> },
  { id: 'job', header: 'Job', cell: (row) => <span className="inline-block max-w-40 truncate align-middle" title={row.jobTitle}>{row.jobTitle}</span> },
  { id: 'widget', header: 'Widget', className: WIDE_ONLY, cell: (row) => <span className="inline-block max-w-32 truncate align-middle">{widgetName(row.widgetName)}</span> },
  { id: 'status', header: 'Status', cell: (row) => <StatusBadge status={row.status} /> },
  { id: 'applied', header: 'Applied', className: WIDE_ONLY, cell: (row) => formatDate(row.appliedAt) },
  { id: 'resume', header: 'Resume', cell: (row) => row.hasResume ? <ResumeLink id={row.id} name={row.name} /> : <span className="text-sm text-[#6B6880]">No resume</span> },
]

/** Mounted per tab, so leaving a tab aborts its request and no stale rows show. */
function TabContent({ tab }: { tab: TabValue }) {
  const { data, error, retry } = useAsyncData(
    (signal) =>
      getCandidates({ page: 1, limit: LIMIT, search: '', status: tab === 'ALL' ? '' : tab }, signal),
    tab,
  )

  if (error) return <ErrorState message={error.message} onRetry={retry} />
  if (!data) return <TableSkeleton />
  if (data.total === 0) return <EmptyState icon={Users} title={EMPTY[tab]} />

  return (
    <motion.div {...enter()} className="flex flex-col gap-3">
      <p className="text-sm text-[#6B6880]" aria-live="polite">
        Showing the latest {data.items.length} of {data.total}
      </p>
      <DataTable
        columns={COLUMNS}
        rows={data.items}
        getRowKey={(row) => row.id}
        caption={`${tab === 'ALL' ? 'All' : statusLabel(tab)} applications`}
        animateRows
      />
    </motion.div>
  )
}

/** `breakdown` is undefined until the overview loads; badges are hidden until then. */
export function ApplicationTabs({ breakdown }: { breakdown?: StatusBreakdownItem[] }) {
  const { role } = useSession()
  const [tab, setTab] = useState<TabValue>('ALL')

  const count = (value: TabValue) =>
    breakdown
      ?.filter((item) => value === 'ALL' || item.status === value)
      .reduce((sum, item) => sum + item.count, 0)

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="font-heading text-xl">Recent applications</CardTitle>
        <Link
          href={`${homePath(role)}/candidates`}
          className="inline-flex min-h-11 items-center text-sm font-semibold text-[#5B4BFF] hover:underline"
        >
          View all
        </Link>
      </CardHeader>
      <CardContent>
        <Tabs.Root value={tab} onValueChange={(value) => setTab(value as TabValue)}>
          <Tabs.List aria-label="Filter applications by status" className="mb-4 flex gap-1 overflow-x-auto p-1">
            {TABS.map((value) => (
              <Tabs.Tab
                key={value}
                value={value}
                className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full px-4 text-sm font-semibold text-[#6B6880] outline-none transition-colors hover:text-[#17142B] focus-visible:ring-2 focus-visible:ring-[#5B4BFF] data-active:bg-[#ECE9FF] data-active:text-[#4A3BE6] motion-reduce:transition-none"
              >
                {value === 'ALL' ? 'All applications' : statusLabel(value)}
                {breakdown && (
                  <span className="rounded-full bg-white/80 px-2 text-xs tabular-nums">{count(value)}</span>
                )}
              </Tabs.Tab>
            ))}
          </Tabs.List>
          {TABS.map((value) => (
            <Tabs.Panel key={value} value={value}>
              <TabContent tab={value} />
            </Tabs.Panel>
          ))}
        </Tabs.Root>
      </CardContent>
    </Card>
  )
}
