'use client'

import { Users } from 'lucide-react'

import { getCandidates } from '@/lib/api'
import { formatDate } from '@/lib/format'
import type { Candidate, PageParams } from '@/types/dashboard'
import type { Column } from './data-table'
import { ListView } from './list-view'
import { PersonCell } from './person-cell'
import { ResumeLink } from './resume-link'
import { StatusBadge } from './status-badge'
import { useWidgetFilter, widgetName } from './widget-filter'

const COLUMNS: readonly Column<Candidate>[] = [
  {
    id: 'name',
    header: 'Candidate',
    cell: (row) => (
      <div className="max-w-64">
        <PersonCell name={row.name} email={row.email} />
      </div>
    ),
  },
  {
    id: 'phone',
    header: 'Phone',
    cell: (row) => row.phone || <span className="text-[#6B6880]">-</span>,
  },
  {
    id: 'widget',
    header: 'Widget',
    cell: (row) => (
      <span
        className="inline-block max-w-40 truncate align-middle"
        title={widgetName(row.widgetName)}
      >
        {widgetName(row.widgetName)}
      </span>
    ),
  },
  {
    id: 'position',
    header: 'Position',
    cell: (row) => (
      <span
        className="inline-block max-w-44 truncate align-middle"
        title={row.jobTitle}
      >
        {row.jobTitle}
      </span>
    ),
  },
  {
    id: 'status',
    header: 'Status',
    cell: (row) => <StatusBadge status={row.status} />,
  },
  {
    id: 'resume',
    header: 'Resume',
    cell: (row) =>
      row.hasResume ? (
        <ResumeLink id={row.id} name={row.name} />
      ) : (
        <span className="text-sm text-[#6B6880]">No resume</span>
      ),
  },
  {
    id: 'applied',
    header: 'Applied',
    cell: (row) => (
      <span className="text-sm text-[#6B6880]">{formatDate(row.appliedAt)}</span>
    ),
  },
]

export function CandidatesList() {
  const { nameOfWidget, renderFilters, renderSummary } = useWidgetFilter()

  function describeNoMatches({ search, status, widgetId }: PageParams) {
    const where = widgetId ? ` in ${nameOfWidget(widgetId)}` : ''
    if (search) {
      return {
        title: 'No search results',
        description: `No applications${where} match "${search}"${status ? ' with that status' : ''}. Check the spelling or clear your filters.`,
      }
    }
    if (status) {
      return {
        title: 'No matches found',
        description: `No applications${where} have that status.`,
      }
    }
    return {
      title: 'No applications for this widget',
      description: `Nothing has been submitted through ${nameOfWidget(widgetId ?? '')} yet.`,
    }
  }

  return (
    <ListView<Candidate>
      animated
      title="Candidates"
      description="Manage and track applicants across all your company widgets."
      countLabel={(total) => (total === 1 ? 'application' : 'applications')}
      searchLabel="Search by name or email"
      caption="Candidate applications"
      emptyIcon={Users}
      emptyTitle="No applications yet"
      emptyDescription="Applications will appear here once candidates apply through your widgets."
      columns={COLUMNS}
      getRowKey={(row) => row.id}
      fetcher={getCandidates}
      describeNoMatches={describeNoMatches}
      renderFilters={renderFilters}
      renderSummary={renderSummary}
    />
  )
}
