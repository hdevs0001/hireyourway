import { listApplications } from '@/lib/applications/list'
import { withApiErrors } from '@/lib/auth/api'
import { requireCompanyAccess } from '@/lib/auth/principal'
import { hasResume, toResumeRow } from '@/lib/candidates/query'

export async function GET(request: Request) {
  return withApiErrors(async () => {
    const { companyId } = await requireCompanyAccess()
    return listApplications(request, companyId, toResumeRow, hasResume)
  })
}
