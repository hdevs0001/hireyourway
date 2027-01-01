'use client'

import { FileText } from 'lucide-react'

import { getResumes } from '@/lib/api'
import { formatDate } from '@/lib/format'
import type { PageParams, ResumeRecord } from '@/types/dashboard'
import type { Column } from './data-table'
import { ListView } from './list-view'
import { PersonCell } from './person-cell'
import { ResumeLink } from './resume-link'
import { StatusBadge } from './status-badge'
import { useWidgetFilter, widgetName } from './widget-filter'

const truncated = (text: string, width: string) => (
  <span className={`inline-block truncate align-middle ${width}`} title={text}>
    {text}
  </span>
)

const COLUMNS: readonly Column<ResumeRecord>[] = [
  {
    id: 'candidate',
    header: 'Candidate',
    cell: (row) => (
      <div className="max-w-64">
        <PersonCell name={row.candidateName} email={row.email} />
      </div>
    ),
  },
  {
    id: 'widget',
    header: 'Widget',
    cell: (row) => truncated(widgetName(row.widgetName), 'max-w-40'),
  },
  {
    id: 'position',
    header: 'Position',
    cell: (row) => truncated(row.jobTitle, 'max-w-44'),
  },
  {
    id: 'status',
    header: 'Status',
    cell: (row) => <StatusBadge status={row.status} />,
  },
  {
    id: 'resume',
    header: 'Resume',
    cell: (row) => (
      <div className="flex flex-col items-end gap-1 md:items-start">
        <ResumeLink id={row.id} name={row.candidateName} />
        <span className="text-xs text-[#6B6880]">
          {truncated(row.fileName ?? 'PDF', 'max-w-40')}
        </span>
      </div>
    ),
  },
  {
    id: 'uploaded',
    header: 'Uploaded',
    cell: (row) => (
      <span className="text-sm text-[#6B6880]">
        {formatDate(row.uploadedAt)}
      </span>
    ),
  },
]

export function ResumesList() {
  const { nameOfWidget, renderFilters, renderSummary } = useWidgetFilter()

  function describeNoMatches({ search, status, widgetId }: PageParams) {
    if (widgetId && !search && !status) {
      return {
        title: 'No resumes for this widget',
        description: `No resumes have been submitted through ${nameOfWidget(widgetId)} yet.`,
      }
    }
    return {
      title: 'No matching resumes',
      description: `Try another candidate name, email, or clear your filters.${
        widgetId ? ` You are searching in ${nameOfWidget(widgetId)}.` : ''
      }`,
    }
  }

  return (
    <ListView<ResumeRecord>
      animated
      title="Resume Management"
      description="Access, search, and manage resumes submitted by candidates across your company widgets."
      countLabel={(total) => (total === 1 ? 'resume' : 'resumes')}
      searchLabel="Search by candidate name or email..."
      caption="Resumes"
      emptyIcon={FileText}
      emptyTitle="No resumes yet"
      emptyDescription="Uploaded candidate resumes will appear here when candidates submit their applications."
      columns={COLUMNS}
      getRowKey={(row) => row.id}
      fetcher={getResumes}
      describeNoMatches={describeNoMatches}
      renderFilters={renderFilters}
      renderSummary={renderSummary}
    />
  )
}
