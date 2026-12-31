import type { Metadata } from 'next'

import { CandidatesList } from '@/components/dashboard/candidates-list'
import { GuardedPage } from '@/components/dashboard/guarded-page'

export const metadata: Metadata = { title: 'Candidates | HireYourWay' }

export default function CandidatesPage() {
  return (
    <GuardedPage area="ADMIN">
      <CandidatesList />
    </GuardedPage>
  )
}
