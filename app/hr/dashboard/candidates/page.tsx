import type { Metadata } from 'next'

import { CandidatesList } from '@/components/dashboard/candidates-list'
import { GuardedPage } from '@/components/dashboard/guarded-page'

export const metadata: Metadata = { title: 'Candidates | HireYourWay' }

export default function HrCandidatesPage() {
  return (
    <GuardedPage area="HR">
      <CandidatesList />
    </GuardedPage>
  )
}
