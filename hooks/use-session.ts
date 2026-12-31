'use client'

import { useContext } from 'react'
import { SessionContext } from '@/components/dashboard/session-provider'
import type { SessionUser } from '@/types/dashboard'

/** The server-verified user. For display only: the server enforces access. */
export function useSession(): SessionUser {
  const user = useContext(SessionContext)
  if (!user) throw new Error('useSession must be used inside SessionProvider')
  return user
}

export function homePath(role: SessionUser['role']) {
  return role === 'HR' ? '/hr/dashboard' : '/dashboard'
}
