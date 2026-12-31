'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { getJobs } from '@/lib/api'
import type { JobRecord } from '@/types/dashboard'

const REFRESH_MS = 15_000

/**
 * The company's jobs, refetched quietly on an interval and when the page becomes
 * active. A failed refresh keeps the rows already on screen.
 */
export function useJobs() {
  const [jobs, setJobs] = useState<JobRecord[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  // Bumped by every local save, so a refetch that started earlier is discarded.
  const version = useRef(0)
  const inFlight = useRef<AbortController | null>(null)

  const refresh = useCallback(async () => {
    inFlight.current?.abort()
    const controller = new AbortController()
    inFlight.current = controller
    const startedAt = version.current
    try {
      const data = await getJobs(controller.signal)
      if (controller.signal.aborted || startedAt !== version.current) return
      setJobs(data.jobs)
      setError(null)
    } catch (err) {
      if (controller.signal.aborted) return
      setError(err instanceof Error ? err.message : 'Could not load jobs.')
    }
  }, [])

  /** Puts a job returned by the server into the list. */
  const save = useCallback(
    (job: JobRecord) => {
      version.current += 1
      setJobs((current) => {
        if (!current) return current
        return current.some((item) => item.id === job.id)
          ? current.map((item) => (item.id === job.id ? job : item))
          : [job, ...current]
      })
      // Also covers a save that landed before the first load finished.
      void refresh()
    },
    [refresh],
  )

  useEffect(() => {
    const refreshIfVisible = () => {
      if (document.visibilityState === 'visible') void refresh()
    }
    const first = window.setTimeout(refresh, 0)
    const timer = window.setInterval(refreshIfVisible, REFRESH_MS)
    document.addEventListener('visibilitychange', refreshIfVisible)
    window.addEventListener('focus', refreshIfVisible)
    return () => {
      window.clearTimeout(first)
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', refreshIfVisible)
      window.removeEventListener('focus', refreshIfVisible)
      inFlight.current?.abort()
    }
  }, [refresh])

  return { jobs, error, refresh, save }
}
