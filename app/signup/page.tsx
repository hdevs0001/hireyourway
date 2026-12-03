import type { Metadata } from 'next'
import { AuthLayout } from '@/components/auth/auth-layout'
import { SignupForm } from '@/components/auth/auth-form'

export const metadata: Metadata = { title: 'Create an account | HireYourWay' }
export default function SignupPage() { return <AuthLayout><SignupForm /></AuthLayout> }
