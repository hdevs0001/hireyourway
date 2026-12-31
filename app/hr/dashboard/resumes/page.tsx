import type { Metadata } from 'next'

import { ResumesList } from '@/components/dashboard/resumes-list'
import { requireDashboardPage } from '@/lib/auth/principal'

export const metadata: Metadata = { title: 'Resumes | HireYourWay' }

export default async function HrResumesPage() {
  await requireDashboardPage('HR')
  return <ResumesList />
}
