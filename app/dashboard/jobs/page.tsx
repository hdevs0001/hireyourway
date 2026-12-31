import type { Metadata } from 'next'

import { JobsManagement } from '@/components/dashboard/jobs-management'
import { GuardedPage } from '@/components/dashboard/guarded-page'

export const metadata: Metadata = { title: 'Jobs | HireYourWay' }

export default function JobsPage() {
  return (
    <GuardedPage area="ADMIN">
      <JobsManagement />
    </GuardedPage>
  )
}
