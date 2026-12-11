import type { Metadata } from 'next'

import { PageHeader } from '@/components/dashboard/page-header'

export const metadata: Metadata = { title: 'Jobs | HireYourWay' }

export default function JobsPage() {
  return <PageHeader title="Jobs" />
}
