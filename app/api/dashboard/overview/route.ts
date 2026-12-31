import { NextResponse } from 'next/server'
import { withApiErrors } from '@/lib/auth/api'
import { requireCompanyAccess } from '@/lib/auth/principal'
import type { OverviewResponse } from '@/types/dashboard'

// TODO: Replace with your real overview query, filtered by the companyId that
// requireCompanyAccess() returns. Never read companyId from the request.
export async function GET() {
  return withApiErrors(async () => {
    await requireCompanyAccess()
    const body: OverviewResponse = {
      stats: {
        totalJobs: { value: 0 },
        totalCandidates: { value: 0 },
        totalResumes: { value: 0 },
        activeHrMembers: { value: 0 },
      },
      recentCandidates: [],
      recentActivity: [],
      statusBreakdown: [],
    }
    return NextResponse.json(body)
  })
}
