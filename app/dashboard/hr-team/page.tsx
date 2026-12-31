import type { Metadata } from 'next'

import { HrTeam } from '@/components/dashboard/hr-team'
import { GuardedPage } from '@/components/dashboard/guarded-page'

export const metadata: Metadata = { title: 'HR Team | HireYourWay' }

export default function HrTeamPage() {
  return (
    <GuardedPage area="ADMIN">
      <HrTeam />
    </GuardedPage>
  )
}
