import { NextResponse } from 'next/server'
import { emptyPage } from '@/lib/api-placeholder'
import { withApiErrors } from '@/lib/auth/api'
import { requireCompanyAccess } from '@/lib/auth/principal'
import type { ResumeRecord } from '@/types/dashboard'

// TODO: Replace with your real query using page, limit, search and status,
// filtered by the companyId that requireCompanyAccess() returns.
export async function GET(request: Request) {
  return withApiErrors(async () => {
    await requireCompanyAccess()
    return NextResponse.json(emptyPage<ResumeRecord>(request))
  })
}
