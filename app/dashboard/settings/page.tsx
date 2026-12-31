import type { Metadata } from 'next'

import { Settings } from '@/components/dashboard/settings'
import { GuardedPage } from '@/components/dashboard/guarded-page'

export const metadata: Metadata = { title: 'Settings | HireYourWay' }

export default function SettingsPage() {
  return (
    <GuardedPage area="ADMIN">
      <Settings />
    </GuardedPage>
  )
}
