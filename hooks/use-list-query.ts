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
  const [limit, setLimit] = useState<number>(PAGE_SIZE_OPTIONS[0])
  const [pageState, setPageState] = useState({ page: 1, signature: '' })

  const search = useDebouncedValue(searchInput, 300).trim()
  const signature = `${search}|${status}|${limit}`
  const page = pageState.signature === signature ? pageState.page : 1

  const params: PageParams = { page, limit, search, status }
  const { data, error, loading, retry } = useAsyncData(
    (signal) => fetcher(params, signal),
    JSON.stringify(params),
  )

  const setPage = useCallback(
    (next: number) => setPageState({ page: next, signature }),
    [signature],
  )

  const clearFilters = useCallback(() => {
    setSearchInput('')
    setStatus('')
  }, [])

  return {
    data,
    error,
    loading,
    retry,
    page,
    limit,
    status,
    searchInput,
    hasFilters: searchInput.trim() !== '' || status !== '',
    setPage,
    setLimit,
    setStatus,
    setSearchInput,
    clearFilters,
  }
}
