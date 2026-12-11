import { NextResponse } from 'next/server'
import { notImplemented } from '@/lib/api-placeholder'
import type { Company } from '@/types/dashboard'

// TODO: Replace with your real company record.
export async function GET() {
  const company: Company = { name: '', email: '', address: '' }
  return NextResponse.json(company)
}

// TODO: Persist changes server-side. Restrict to ADMIN.
export async function PATCH() {
  return notImplemented()
}
