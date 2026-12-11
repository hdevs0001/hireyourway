import { NextResponse } from 'next/server'
import type { Paginated } from '@/types/dashboard'

/**
 * Placeholder helpers for the /api/dashboard routes.
 * Replace each route handler with your real backend logic.
 */

export function emptyPage<T>(request: Request): Paginated<T> {
  const { searchParams } = new URL(request.url)
  const page = Math.max(1, Number(searchParams.get('page')) || 1)
  const limit = Math.min(50, Math.max(1, Number(searchParams.get('limit')) || 10))
  return { items: [], total: 0, page, limit }
}

export function notImplemented(): NextResponse {
  return NextResponse.json(
    { message: 'This endpoint is not connected to a backend yet.' },
    { status: 501 },
  )
}
