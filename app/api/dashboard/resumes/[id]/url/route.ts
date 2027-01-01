import { NextResponse } from 'next/server'
import { apiError, withApiErrors } from '@/lib/auth/api'
import { requireCompanyAccess } from '@/lib/auth/principal'
import { prisma } from '@/lib/prisma'
import {
  resumeAsset,
  resumeExists,
  signedResumeUrl,
} from '@/lib/uploadResume/signedUrl'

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
      select: { resumeUrl: true, resumePublicId: true },
    })
    if (!application?.resumeUrl) return apiError('Resume not found.', 404)

    const asset = resumeAsset(
      application.resumeUrl,
      application.resumePublicId,
    )
    if (!asset) {
      return apiError(
        'This resume cannot be opened securely. It needs to be uploaded again.',
        409,
      )
    }
    if (!(await resumeExists(asset))) {
      return apiError(
        'This resume file is no longer in storage. It needs to be uploaded again.',
        404,
      )
    }
    if (asset.type === 'upload') {
      console.warn(`[resume] application ${id} is still a public file`)
    }
    return NextResponse.json({ url: signedResumeUrl(asset) })
  })
}
