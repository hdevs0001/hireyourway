'use client'

import { SearchX } from 'lucide-react'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useListQuery } from '@/hooks/use-list-query'
import type { LucideIcon } from 'lucide-react'
import type { PageParams, Paginated } from '@/types/dashboard'
import { DataTable, type Column } from './data-table'
import { EmptyState } from './empty-state'
import { ErrorState } from './error-state'
import { ListToolbar } from './list-toolbar'
import { PageHeader } from './page-header'
import { Pagination } from './pagination'
import { TableSkeleton } from './table-skeleton'

interface ListViewProps<T> {
  title: string
  description: string
  searchLabel: string
  caption: string
  emptyIcon: LucideIcon
  emptyTitle: string
  emptyDescription: string
  columns: readonly Column<T>[]
  getRowKey: (row: T) => string
  fetcher: (params: PageParams, signal: AbortSignal) => Promise<Paginated<T>>
}

export function ListView<T>({
  title,
  description,
  searchLabel,
  caption,
  emptyIcon,
  emptyTitle,
  emptyDescription,
  columns,
  getRowKey,
  fetcher,
}: ListViewProps<T>) {
  const query = useListQuery(fetcher)
  const { data, error, loading } = query

  let body: React.ReactNode
  if (error && !data) {
    body = <ErrorState message={error.message} onRetry={query.retry} />
  } else if (!data) {
    body = <TableSkeleton />
  } else if (data.items.length === 0) {
    body = query.hasFilters ? (
      <EmptyState
        icon={SearchX}
        title="No matches found"
        description="Try a different search or clear your filters."
        action={
          <Button variant="outline" onClick={query.clearFilters}>
            Clear filters
          </Button>
        }
      />
    ) : (
      <EmptyState
        icon={emptyIcon}
        title={emptyTitle}
        description={emptyDescription}
      />
    )
  } else {
    body = (
      <div
        className={loading ? 'opacity-60 transition-opacity' : 'transition-opacity'}
        aria-busy={loading}
      >
        <DataTable
          columns={columns}
          rows={data.items}
          getRowKey={getRowKey}
          caption={caption}
        />
      </div>
    )
  }

  return (
    <>
      <PageHeader title={title} description={description}>
        {data && (
          <span className="inline-flex h-9 items-center self-start rounded-full bg-[#ECE9FF] px-4 text-sm font-semibold text-[#4A3BE6] sm:self-auto">
            {data.total} total
          </span>
        )}
      </PageHeader>
      <Card className="gap-5">
        <div className="px-6">
          <ListToolbar
            searchLabel={searchLabel}
            searchInput={query.searchInput}
            status={query.status}
            limit={query.limit}
            hasFilters={query.hasFilters}
            onSearchChange={query.setSearchInput}
            onStatusChange={query.setStatus}
            onLimitChange={query.setLimit}
            onClear={query.clearFilters}
          />
        </div>
        <div className="px-6">{body}</div>
        {data && data.total > 0 && (
          <div className="px-6">
            <Pagination
              page={query.page}
              limit={query.limit}
              total={data.total}
              disabled={loading}
              onPageChange={query.setPage}
            />
          </div>
        )}
      </Card>
    </>
  )
}
