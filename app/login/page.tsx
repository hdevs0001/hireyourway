import type { Metadata } from 'next'
import { AuthLayout } from '@/components/auth/auth-layout'
import { LoginForm } from '@/components/auth/auth-form'

export const metadata: Metadata = { title: 'Log in | HireYourWay' }
export default function LoginPage() { return <AuthLayout><LoginForm /></AuthLayout> }
