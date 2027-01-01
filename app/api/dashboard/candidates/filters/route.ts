import { NextResponse } from 'next/server'
import { withApiErrors } from '@/lib/auth/api'
import { requireCompanyAccess } from '@/lib/auth/principal'
import { prisma } from '@/lib/prisma'

/** Widget names for the filter. Open to HR, so no widget configuration. */
export async function GET() {
  return withApiErrors(async () => {
    const { companyId } = await requireCompanyAccess()
    // Inactive widgets too: their past applications stay reachable.
    const widgets = await prisma.widget.findMany({
      where: { companyId },
      select: { id: true, widgetName: true, isActive: true },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    })
    return NextResponse.json({ widgets })
  })
}
