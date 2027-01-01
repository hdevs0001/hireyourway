'use client'

import { useCallback, useState } from 'react'

import type { CandidateStatus, PageParams, Paginated } from '@/types/dashboard'
import { useAsyncData } from './use-async-data'
import { useDebouncedValue } from './use-debounced-value'

export const PAGE_SIZE_OPTIONS = [10, 20, 50] as const

type Fetcher<T> = (
  params: PageParams,
  signal: AbortSignal,
) => Promise<Paginated<T>>

/**
 * Owns search / filter / page-size / page state for a server-paginated list.
 * The page snaps back to 1 whenever the filter signature changes, without an
 * effect: the stored page is only honoured while its signature is current.
 */
export function useListQuery<T>(fetcher: Fetcher<T>) {
  const [searchInput, setSearchInput] = useState('')
  const [status, setStatus] = useState<CandidateStatus | ''>('')
  const [widgetId, setWidgetId] = useState('')
  const [limit, setLimit] = useState<number>(PAGE_SIZE_OPTIONS[0])
  const [pageState, setPageState] = useState({ page: 1, signature: '' })

  const search = useDebouncedValue(searchInput, 300).trim()
  const signature = `${search}|${status}|${widgetId}|${limit}`
  const current = pageState.signature === signature
  const page = current ? pageState.page : 1
  // Forget the old page as soon as a filter changes, so returning to an
  // earlier filter combination also starts at page 1.
  if (!current) setPageState({ page: 1, signature })

  const params: PageParams = { page, limit, search, status, widgetId }
  const key = JSON.stringify(params)
  const {
    data: result,
    error,
    loading: fetching,
    retry,
  } = useAsyncData(
    // The params travel with the rows, so the screen can tell what it shows.
    async (signal) => ({ ...(await fetcher(params, signal)), params, key }),
    key,
  )
  // Also true in the render before the effect starts the next request.
  const loading = fetching || (result !== null && result.key !== key)

  // Rows can disappear between requests: fall back to the last real page.
  if (!loading && result && result.items.length === 0 && page > 1) {
    setPageState({
      page: Math.max(1, Math.ceil(result.total / limit)),
      signature,
    })
  }

  const setPage = useCallback(
    (next: number) => setPageState({ page: next, signature }),
    [signature],
  )

  const clearFilters = useCallback(() => {
    setSearchInput('')
    setStatus('')
    setWidgetId('')
  }, [])

  return {
    data: result,
    error,
    loading,
    retry,
    page,
    limit,
    status,
    widgetId,
    searchInput,
    hasFilters: searchInput.trim() !== '' || status !== '' || widgetId !== '',
    setPage,
    setLimit,
    setStatus,
    setWidgetId,
    setSearchInput,
    clearFilters,
  }
}
