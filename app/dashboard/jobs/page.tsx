import type { Metadata } from 'next'

import { PageHeader } from '@/components/dashboard/page-header'
import { requireDashboardPage } from '@/lib/auth/principal'

export const metadata: Metadata = { title: 'Jobs | HireYourWay' }

export default async function JobsPage() {
  await requireDashboardPage('ADMIN')
  return <PageHeader title="Jobs" />
}
