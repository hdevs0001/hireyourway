import { NextResponse } from 'next/server'
import { emptyPage } from '@/lib/api-placeholder'
import type { ResumeRecord } from '@/types/dashboard'

// TODO: Replace with your real query using page, limit, search and status.
export async function GET(request: Request) {
  return NextResponse.json(emptyPage<ResumeRecord>(request))
}
