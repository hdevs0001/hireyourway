'use client'

import { createContext } from 'react'
import type { SessionUser } from '@/types/dashboard'

export const SessionContext = createContext<SessionUser | null>(null)

export function SessionProvider({
  user,
  children,
}: {
  user: SessionUser
  children: React.ReactNode
}) {
  return <SessionContext value={user}>{children}</SessionContext>
}
