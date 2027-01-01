import { NextResponse } from 'next/server'
import { apiError, withApiErrors } from '@/lib/auth/api'
import { requireCompanyOwner } from '@/lib/auth/principal'
import { prisma } from '@/lib/prisma'
import { companySchema } from '@/lib/validation/company.schema'
import type { Company } from '@/types/dashboard'

const select = { companyName: true, email: true, address: true } as const

function toCompany(row: { companyName: string; email: string; address: string | null }): Company {
  return { name: row.companyName, email: row.email, address: row.address ?? '' }
}

export async function GET() {
  return withApiErrors(async () => {
    const { id, companyId } = await requireCompanyOwner()
    const company = await prisma.company.findFirst({
      where: { id: companyId, ownerUserId: id },
      select,
    })
    if (!company) return apiError('Company not found.', 404)
    return NextResponse.json(toCompany(company))
  })
}

export async function PATCH(request: Request) {
  return withApiErrors(async () => {
    const { id, companyId } = await requireCompanyOwner()
    // Unknown keys (id, companyId, ownerUserId, ...) are stripped by Zod.
    const parsed = companySchema.safeParse(await request.json().catch(() => null))
    if (!parsed.success) {
      return apiError(parsed.error.issues[0]?.message ?? 'Invalid input', 400)
    }
    const { name, email, address } = parsed.data
    const company = await prisma.company.update({
      where: { id: companyId, ownerUserId: id },
      data: { companyName: name, email, address: address || null },
      select,
    })
    return NextResponse.json(toCompany(company))
  })
}
