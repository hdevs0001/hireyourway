import { notImplemented } from '@/lib/api-placeholder'
import { apiError, withApiErrors } from '@/lib/auth/api'
import { requireCompanyAccess } from '@/lib/auth/principal'
import { prisma } from '@/lib/prisma'

// TODO: Return a short-lived signed URL. Ownership is already checked below.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return withApiErrors(async () => {
    const { companyId } = await requireCompanyAccess()
    const { id } = await params
    const owned = await prisma.application.count({ where: { id, companyId } })
    if (!owned) return apiError('Resume not found.', 404)
    return notImplemented()
  })
}
