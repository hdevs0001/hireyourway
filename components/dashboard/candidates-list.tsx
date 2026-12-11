'use client'

import { Users } from 'lucide-react'

import { getCandidates } from '@/lib/api'
import { formatDate } from '@/lib/format'
import type { Candidate } from '@/types/dashboard'
import type { Column } from './data-table'
import { ListView } from './list-view'
import { PersonCell } from './person-cell'
import { ResumeLink } from './resume-link'
import { StatusBadge } from './status-badge'

const COLUMNS: readonly Column<Candidate>[] = [
  {
    id: 'name',
    header: 'Candidate',
    cell: (row) => <PersonCell name={row.name} email={row.email} />,
  },
  {
    id: 'phone',
    header: 'Phone',
    cell: (row) => row.phone ?? <span className="text-[#6B6880]">-</span>,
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
    id: 'createdAt',
    header: 'Created',
    cell: (row) => (
      <span className="text-sm text-[#6B6880]">{formatDate(row.createdAt)}</span>
    ),
  },
]

export function CandidatesList() {
  return (
    <ListView<Candidate>
      title="Candidates"
      description="Everyone who has applied, in one place."
      searchLabel="Search by name or email"
      caption="Candidates"
      emptyIcon={Users}
      emptyTitle="No candidates yet"
      emptyDescription="New applicants will show up here as soon as they apply."
      columns={COLUMNS}
      getRowKey={(row) => row.id}
      fetcher={getCandidates}
    />
  )
}
