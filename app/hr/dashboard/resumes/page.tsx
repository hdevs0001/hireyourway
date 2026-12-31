import type { Metadata } from 'next'

import { ResumesList } from '@/components/dashboard/resumes-list'
import { GuardedPage } from '@/components/dashboard/guarded-page'

export const metadata: Metadata = { title: 'Resumes | HireYourWay' }

export default function HrResumesPage() {
  return (
    <GuardedPage area="HR">
      <ResumesList />
    </GuardedPage>
  )
}
