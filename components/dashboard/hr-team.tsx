'use client'

import { useState } from 'react'
import { Lock, UserCog } from 'lucide-react'
import { toast } from 'sonner'

import { Card, CardContent } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { useAsyncData } from '@/hooks/use-async-data'
import { useSession } from '@/hooks/use-session'
import { getHrMembers, setHrMemberActive } from '@/lib/api'
import { formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { HrMember } from '@/types/dashboard'
import { AddHrDialog } from './add-hr-dialog'
import { DataTable, type Column } from './data-table'
import { EmptyState } from './empty-state'
import { ErrorState } from './error-state'
import { PageHeader } from './page-header'
import { PersonCell } from './person-cell'
import { TableSkeleton } from './table-skeleton'

export function HrTeam() {
  const session = useSession()
  const isAdmin = session.role === 'ADMIN'

  if (!isAdmin) {
    return (
      <>
        <PageHeader title="HR Team" />
        <Card>
          <CardContent>
            <EmptyState
              icon={Lock}
              title="Admins only"
              description="You don't have permission to manage HR accounts."
            />
          </CardContent>
        </Card>
      </>
    )
  }

  return <HrTeamAdmin />
}

function HrTeamAdmin() {
  const { data, error, retry } = useAsyncData(
    (signal) => getHrMembers(signal),
    'hr-team',
  )
  const [overrides, setOverrides] = useState<Record<string, HrMember>>({})
  const [added, setAdded] = useState<HrMember[]>([])
  const [pendingIds, setPendingIds] = useState<ReadonlySet<string>>(new Set())

  const members = data
    ? [...added, ...data.filter((m) => !added.some((a) => a.id === m.id))].map(
        (member) => overrides[member.id] ?? member,
      )
    : null

  async function toggleActive(member: HrMember, active: boolean) {
    setPendingIds((prev) => new Set(prev).add(member.id))
    try {
      const updated = await setHrMemberActive(member.id, active)
      setOverrides((prev) => ({ ...prev, [member.id]: updated }))
      toast.success(
        `${member.name} was ${active ? 'activated' : 'deactivated'}.`,
      )
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Could not update this account.',
      )
    } finally {
      setPendingIds((prev) => {
        const next = new Set(prev)
        next.delete(member.id)
        return next
      })
    }
  }

  const columns: readonly Column<HrMember>[] = [
    {
      id: 'member',
      header: 'Member',
      cell: (row) => <PersonCell name={row.name} email={row.email} />,
    },
    {
      id: 'createdAt',
      header: 'Added',
      cell: (row) => (
        <span className="text-sm text-[#6B6880]">
          {formatDate(row.createdAt)}
        </span>
      ),
    },
    {
      id: 'active',
      header: 'Access',
      cell: (row) => (
        <div className="flex items-center gap-3">
          <Switch
            checked={row.active}
            disabled={pendingIds.has(row.id)}
            onCheckedChange={(checked) => toggleActive(row, checked)}
            aria-label={`${row.active ? 'Deactivate' : 'Activate'} ${row.name}`}
          />
          <span
            className={cn(
              'text-sm font-medium',
              row.active ? 'text-[#157A4F]' : 'text-[#6B6880]',
            )}
          >
            {row.active ? 'Active' : 'Inactive'}
          </span>
        </div>
      ),
    },
  ]

  let body: React.ReactNode
  if (error && !data) {
    body = <ErrorState message={error.message} onRetry={retry} />
  } else if (!members) {
    body = <TableSkeleton rows={4} />
  } else if (members.length === 0) {
    body = (
      <EmptyState
        icon={UserCog}
        title="No HR members yet"
        description="Add your first teammate to start collaborating."
      />
    )
  } else {
    body = (
      <DataTable
        columns={columns}
        rows={members}
        getRowKey={(row) => row.id}
        caption="HR team members"
      />
    )
  }

  return (
    <>
      <PageHeader
        title="HR Team"
        description="Create and manage accounts for your recruiters."
      >
        <AddHrDialog onCreated={(member) => setAdded((prev) => [member, ...prev])} />
      </PageHeader>
      <Card>
        <CardContent>{body}</CardContent>
      </Card>
    </>
  )
}
