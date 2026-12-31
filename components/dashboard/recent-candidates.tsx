'use client'

import Link from 'next/link'
import { ArrowRight, Users } from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { homePath, useSession } from '@/hooks/use-session'
import { formatRelative } from '@/lib/format'
import type { RecentCandidate } from '@/types/dashboard'
import { EmptyState } from './empty-state'
import { PersonCell } from './person-cell'
import { StatusBadge } from './status-badge'

export function RecentCandidates({ items }: { items: RecentCandidate[] }) {
  const { role } = useSession()

  return (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="font-heading text-xl">Recent candidates</CardTitle>
        <Link
          href={`${homePath(role)}/candidates`}
          className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-[#5B4BFF] hover:underline"
        >
          View all
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No candidates yet"
            description="New applicants will appear here."
          />
        ) : (
          <ul className="flex flex-col divide-y divide-[#E8E1D6]">
            {items.map((candidate) => (
              <li
                key={candidate.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <PersonCell name={candidate.name} email={candidate.email} />
                <div className="flex items-center gap-3">
                  <StatusBadge status={candidate.status} />
                  <span className="hidden text-xs text-[#6B6880] sm:inline">
                   {formatRelative(candidate.createdAt, new Date())}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
