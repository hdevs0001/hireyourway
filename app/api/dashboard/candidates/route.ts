import { NextResponse } from 'next/server'
import { apiError, withApiErrors } from '@/lib/auth/api'
import { requireCompanyAccess } from '@/lib/auth/principal'
import {
  applicationSelect,
  applicationWhere,
  parseCandidateQuery,
  toCandidateRow,
} from '@/lib/candidates/query'
import { prisma } from '@/lib/prisma'
import type { Candidate, Paginated } from '@/types/dashboard'

export async function GET(request: Request) {
  return withApiErrors(async () => {
    const { companyId } = await requireCompanyAccess()

    const parsed = parseCandidateQuery(request.url)
    if (!parsed.success) {
      const issue = parsed.error.issues[0]
      return apiError(`Invalid ${String(issue?.path[0] ?? 'query')}.`, 400)
    }
    const { page, limit, widgetId } = parsed.data

    if (widgetId) {
      // Another company's widget looks the same as one that does not exist.
      const owned = await prisma.widget.count({
        where: { id: widgetId, companyId },
      })
      if (!owned) return apiError('Widget not found.', 404)
    }

    const where = applicationWhere(companyId, parsed.data)
    const [rows, total] = await prisma.$transaction([
      prisma.application.findMany({
        where,
        select: applicationSelect,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.application.count({ where }),
    ])

    const body: Paginated<Candidate> = {
      items: rows.map(toCandidateRow),
      total,
      page,
      limit,
    }
    return NextResponse.json(body)
  })
}
