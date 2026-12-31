import type { Metadata } from 'next'

import { CandidatesList } from '@/components/dashboard/candidates-list'
import { requireDashboardPage } from '@/lib/auth/principal'

export const metadata: Metadata = { title: 'Candidates | HireYourWay' }

export default async function HrCandidatesPage() {
  await requireDashboardPage('HR')
  return <CandidatesList />
}
