import type { Metadata } from 'next'

import { Overview } from '@/components/dashboard/overview'
import { requireDashboardPage } from '@/lib/auth/principal'

export const metadata: Metadata = { title: 'Overview | HireYourWay' }

export default async function OverviewPage() {
  await requireDashboardPage('ADMIN')
  return <Overview />
}
