import type { Metadata } from 'next'

import { HrTeam } from '@/components/dashboard/hr-team'
import { requireDashboardPage } from '@/lib/auth/principal'

export const metadata: Metadata = { title: 'HR Team | HireYourWay' }

export default async function HrTeamPage() {
  await requireDashboardPage('ADMIN')
  return <HrTeam />
}
