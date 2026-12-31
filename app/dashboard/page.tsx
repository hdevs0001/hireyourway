import type { Metadata } from 'next'

import { Overview } from '@/components/dashboard/overview'
import { GuardedPage } from '@/components/dashboard/guarded-page'

export const metadata: Metadata = { title: 'Overview | HireYourWay' }

export default function OverviewPage() {
  return (
    <GuardedPage area="ADMIN">
      <Overview />
    </GuardedPage>
  )
}
