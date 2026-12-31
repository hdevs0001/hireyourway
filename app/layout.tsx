import { Analytics } from '@vercel/analytics/next'
import { Bricolage_Grotesque, Inter } from 'next/font/google'
import type { Metadata, Viewport } from 'next'
import { Toaster } from 'sonner'
import SmoothScroll from '@/components/SmoothScroll'
import './globals.css'

const heading = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-heading', weight: ['600', '700', '800'] })
const body = Inter({ subsets: ['latin'], variable: '--font-body' })
export const metadata: Metadata = { title: 'HireYourWay | Simple recruitment management', description: 'Bring job posts, applications, resumes and candidates together in one calm recruitment dashboard.', openGraph: { title: 'HireYourWay | Simple recruitment management', description: 'A calmer, more human way to hire. Bring your whole hiring process together in one place.', type: 'website' } }
export const viewport: Viewport = { colorScheme: 'light', themeColor: '#FBF8F3' }
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body className={`${heading.variable} ${body.variable} antialiased`}><SmoothScroll>{children}</SmoothScroll><Toaster richColors position="top-center"/>{process.env.NODE_ENV === 'production' && <Analytics/>}</body></html> }
