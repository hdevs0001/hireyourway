import type { Metadata } from 'next'

import { PageHeader } from '@/components/dashboard/page-header'
import { GuardedPage } from '@/components/dashboard/guarded-page'

export const metadata: Metadata = { title: 'Jobs | HireYourWay' }

export default function JobsPage() {
  return (
    <GuardedPage area="ADMIN">
      <PageHeader title="Jobs" />
    </GuardedPage>
  )
}
