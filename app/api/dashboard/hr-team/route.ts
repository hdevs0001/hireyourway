import { NextResponse } from 'next/server'
import { notImplemented } from '@/lib/api-placeholder'
import type { HrMember } from '@/types/dashboard'

// TODO: Replace with your real query. Restrict to ADMIN on the server.
export async function GET() {
  const members: HrMember[] = []
  return NextResponse.json(members)
}

// TODO: Create the HR member server-side. Always assign the HR role on the server.
export async function POST() {
  return notImplemented()
}
