import type { Metadata } from 'next'

import { Settings } from '@/components/dashboard/settings'
import { requireDashboardPage } from '@/lib/auth/principal'

export const metadata: Metadata = { title: 'Settings | HireYourWay' }

export default async function SettingsPage() {
  await requireDashboardPage('ADMIN')
  return <Settings />
}
