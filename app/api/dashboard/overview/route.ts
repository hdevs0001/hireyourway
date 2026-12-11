import { NextResponse } from 'next/server'
import type { OverviewResponse } from '@/types/dashboard'

// TODO: Replace with your real overview query.
export async function GET() {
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
}
