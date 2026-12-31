import { NextResponse } from 'next/server'
import { notImplemented } from '@/lib/api-placeholder'
import { withApiErrors } from '@/lib/auth/api'
import { requireCompanyOwner } from '@/lib/auth/principal'
import type { Company } from '@/types/dashboard'

// TODO: Replace with the record of the companyId from requireCompanyOwner().
export async function GET() {
  return withApiErrors(async () => {
    await requireCompanyOwner()
    const company: Company = { name: '', email: '', address: '' }
    return NextResponse.json(company)
  })
}

// TODO: Persist changes server-side.
export async function PATCH() {
  return withApiErrors(async () => {
    await requireCompanyOwner()
    return notImplemented()
  })
}
