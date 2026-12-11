import { NextResponse } from 'next/server'
import { emptyPage } from '@/lib/api-placeholder'
import type { Candidate } from '@/types/dashboard'

// TODO: Replace with your real query using page, limit, search and status.
export async function GET(request: Request) {
  return NextResponse.json(emptyPage<Candidate>(request))
}
