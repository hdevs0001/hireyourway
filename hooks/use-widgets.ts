'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { getWidgets } from '@/lib/api'
import type { WidgetRecord } from '@/types/dashboard'

/**
 * The company's widgets, refetched when the window regains focus. A failed
 * refresh keeps the rows already on screen.
 */
export function useWidgets() {
  const [widgets, setWidgets] = useState<WidgetRecord[] | null>(null)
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
      const data = await getWidgets(controller.signal)
      if (controller.signal.aborted || startedAt !== version.current) return
      setWidgets(data.widgets)
      setError(null)
    } catch (err) {
      if (controller.signal.aborted) return
      setError(err instanceof Error ? err.message : 'Could not load widgets.')
    }
  }, [])

  /** Puts a widget returned by the server into the list. */
  const save = useCallback(
    (widget: WidgetRecord) => {
      version.current += 1
      setWidgets((current) => {
        if (!current) return current
        return current.some((item) => item.id === widget.id)
          ? current.map((item) => (item.id === widget.id ? widget : item))
          : [widget, ...current]
      })
      void refresh()
    },
    [refresh],
  )

  useEffect(() => {
    const first = window.setTimeout(refresh, 0)
    window.addEventListener('focus', refresh)
    return () => {
      window.clearTimeout(first)
      window.removeEventListener('focus', refresh)
      inFlight.current?.abort()
    }
  }, [refresh])

  return { widgets, error, refresh, save }
}
