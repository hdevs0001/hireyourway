import type { Metadata } from 'next'

import { CandidatesList } from '@/components/dashboard/candidates-list'

export const metadata: Metadata = { title: 'Candidates | HireYourWay' }

export default function CandidatesPage() {
  return <CandidatesList />
}
