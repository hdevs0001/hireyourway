import type { Metadata } from 'next'

import { HrTeam } from '@/components/dashboard/hr-team'

export const metadata: Metadata = { title: 'HR Team | HireYourWay' }

export default function HrTeamPage() {
  return <HrTeam />
}
