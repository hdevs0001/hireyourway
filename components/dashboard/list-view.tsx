'use client'

import { SearchX } from 'lucide-react'

import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { motion } from 'motion/react'
import { useListQuery } from '@/hooks/use-list-query'
import type { LucideIcon } from 'lucide-react'
import type { PageParams, Paginated } from '@/types/dashboard'
import { DataTable, type Column } from './data-table'
import { EmptyState } from './empty-state'
import { ErrorState } from './error-state'
import { ListToolbar } from './list-toolbar'
import { enter } from './motion'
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
  /** Word after the total in the header badge. */
  countLabel?: (total: number) => string
  /** Extra toolbar controls. */
  renderFilters?: (query: ListQuery<T>) => React.ReactNode
  /** A line under the toolbar describing the active filters. */
  renderSummary?: (query: ListQuery<T>) => React.ReactNode
  /** Replaces the "No matches" text for a filtered, empty result. */
  describeNoMatches?: (params: PageParams) => {
    title: string
    description: string
  }
  /** Entrance animations for the header, toolbar, table and rows. */
  animated?: boolean
}

export type ListQuery<T> = ReturnType<typeof useListQuery<T>>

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
  countLabel = () => 'total',
  renderFilters,
  renderSummary,
  describeNoMatches,
  animated = false,
}: ListViewProps<T>) {
  const query = useListQuery(fetcher)
  const { data, error, loading } = query
  const entrance = (delay: number, y: number) =>
    animated ? enter(delay, y) : { initial: false as const }

  let body: React.ReactNode
  if (error && !data) {
    body = <ErrorState message={error.message} onRetry={query.retry} />
  } else if (!data) {
    body = <TableSkeleton />
  } else if (data.items.length === 0) {
    const { search, status, widgetId } = data.params
    const filtered = Boolean(search || status || widgetId)
    body = filtered ? (
      <EmptyState
        icon={SearchX}
        {...(describeNoMatches?.(data.params) ?? {
          title: 'No matches found',
          description: 'Try a different search or clear your filters.',
        })}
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
        className={cn(
          'transition-opacity duration-200',
          loading && 'pointer-events-none opacity-60',
        )}
        aria-busy={loading}
      >
        <DataTable
          columns={columns}
          rows={data.items}
          getRowKey={getRowKey}
          caption={caption}
          animateRows={animated}
        />
      </div>
    )
  }

  return (
    <>
      <motion.div {...entrance(0, 0)}>
        <PageHeader title={title} description={description}>
          {data && (
            <span
              aria-live="polite"
              className="inline-flex h-9 items-center self-start rounded-full bg-[#ECE9FF] px-4 text-sm font-semibold text-[#4A3BE6] sm:self-auto"
            >
              {data.total} {countLabel(data.total)}
            </span>
          )}
        </PageHeader>
      </motion.div>
      <Card className="gap-5">
        <motion.div className="px-6" {...entrance(0.05, 8)}>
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
            filters={renderFilters?.(query)}
            searching={
              data !== null &&
              (loading || query.searchInput.trim() !== data.params.search)
            }
          />
          {renderSummary?.(query)}
        </motion.div>
        <motion.div className="px-6" {...entrance(0.1, 8)}>
          {body}
        </motion.div>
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
