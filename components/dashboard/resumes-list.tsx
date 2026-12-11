'use client'

import { FileText } from 'lucide-react'

import { getResumes } from '@/lib/api'
import type { ResumeRecord } from '@/types/dashboard'
import type { Column } from './data-table'
import { ListView } from './list-view'
import { PersonCell } from './person-cell'
import { ResumeLink } from './resume-link'
import { StatusBadge } from './status-badge'

const COLUMNS: readonly Column<ResumeRecord>[] = [
  {
    id: 'candidate',
    header: 'Candidate',
    cell: (row) => <PersonCell name={row.candidateName} email={row.email} />,
  },
  {
    id: 'status',
    header: 'Status',
    cell: (row) => <StatusBadge status={row.status} />,
  },
  {
    id: 'resume',
    header: 'Resume',
    cell: (row) => <ResumeLink id={row.id} name={row.candidateName} />,
  },
]

export function ResumesList() {
  return (
    <ListView<ResumeRecord>
      title="Resumes"
      description="Review the resumes candidates have shared with you."
      searchLabel="Search by candidate name or email"
      caption="Resumes"
      emptyIcon={FileText}
      emptyTitle="No resumes yet"
      emptyDescription="Uploaded resumes will appear here."
      columns={COLUMNS}
      getRowKey={(row) => row.id}
      fetcher={getResumes}
    />
  )
}
