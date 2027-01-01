import { NextResponse } from 'next/server'
import { apiError, withApiErrors } from '@/lib/auth/api'
import { requireCompanyAccess } from '@/lib/auth/principal'
import { prisma } from '@/lib/prisma'
import { signedResumeUrl } from '@/lib/uploadResume/signedUrl'

/** `id` is an application id. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return withApiErrors(async () => {
    const { companyId } = await requireCompanyAccess()
    const { id } = await params
    const application = await prisma.application.findFirst({
      where: { id, companyId },
      select: { resumeUrl: true },
    })
    const url = application?.resumeUrl && signedResumeUrl(application.resumeUrl)
    if (!url) return apiError('Resume not found.', 404)
    return NextResponse.json({ url })
  })
}
