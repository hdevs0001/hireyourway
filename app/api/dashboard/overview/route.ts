import { NextResponse } from 'next/server'
import { withApiErrors } from '@/lib/auth/api'
import { requireCompanyAccess } from '@/lib/auth/principal'
import { hasResume } from '@/lib/candidates/query'
import { prisma } from '@/lib/prisma'
import { CANDIDATE_STATUSES, type ActivityEvent, type OverviewResponse } from '@/types/dashboard'

const ACTIVITY_LIMIT = 8

export async function GET() {
  return withApiErrors(async () => {
    const { companyId, role } = await requireCompanyAccess()
    const isAdmin = role === 'ADMIN'

    const [jobs, candidates, resumes, statuses, applications, activeHr, hrAccounts] =
      await Promise.all([
        prisma.job.count({ where: { companyId } }),
        prisma.candidate.count({ where: { companyId } }),
        prisma.application.count({ where: { companyId, ...hasResume } }),
        prisma.application.groupBy({
          by: ['candidateStatus'],
          where: { companyId },
          _count: { _all: true },
        }),
        prisma.application.findMany({
          where: { companyId },
          orderBy: { createdAt: 'desc' },
          take: ACTIVITY_LIMIT,
          select: {
            id: true,
            createdAt: true,
            candidate: { select: { name: true } },
            job: { select: { title: true } },
          },
        }),
        // HR data is for the company owner only.
        isAdmin ? prisma.user.count({ where: { companyId, role: 'HR', isActive: true } }) : null,
        isAdmin
          ? prisma.user.findMany({
              where: { companyId, role: 'HR' },
              orderBy: { createdAt: 'desc' },
              take: ACTIVITY_LIMIT,
              select: { id: true, name: true, createdAt: true },
            })
          : [],
      ])

    // Only events the database actually records. There is no status history.
    const recentActivity: ActivityEvent[] = [
      ...applications.map((a) => ({
        id: `application-${a.id}`,
        type: 'CANDIDATE_ADDED' as const,
        message: `${a.candidate.name} applied for ${a.job.title}`,
        createdAt: a.createdAt.toISOString(),
      })),
      ...hrAccounts.map((u) => ({
        id: `hr-${u.id}`,
        type: 'HR_ACCOUNT_CREATED' as const,
        message: `HR account created for ${u.name ?? 'a team member'}`,
        createdAt: u.createdAt.toISOString(),
      })),
    ]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, ACTIVITY_LIMIT)

    const body: OverviewResponse = {
      stats: {
        totalJobs: { value: jobs },
        totalCandidates: { value: candidates },
        totalResumes: { value: resumes },
        ...(activeHr !== null && { activeHrMembers: { value: activeHr } }),
      },
      statusBreakdown: CANDIDATE_STATUSES.map((status) => ({
        status,
        count: statuses.find((s) => s.candidateStatus === status)?._count._all ?? 0,
      })),
      recentActivity,
    }
    return NextResponse.json(body)
  })
}
