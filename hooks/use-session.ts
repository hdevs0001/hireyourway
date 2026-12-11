'use client'

import type { SessionUser } from '@/types/dashboard'

/**
 * TODO: Replace with your real session (e.g. Better Auth, NextAuth, Clerk).
 * The role must come from a trusted server-side session.
 */
export function useSession(): SessionUser {
  return {
    name: 'Admin',
    email: 'admin@hireyourway.com',
    role: 'ADMIN',
  }
}
