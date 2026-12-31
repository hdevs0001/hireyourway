import type { Metadata } from 'next'

import { GuardedPage } from '@/components/dashboard/guarded-page'
import { WidgetsManagement } from '@/components/dashboard/widgets-management'

export const metadata: Metadata = { title: 'Widgets | HireYourWay' }

export default function WidgetsPage() {
  return (
    <GuardedPage area="ADMIN">
      <WidgetsManagement />
    </GuardedPage>
  )
}
