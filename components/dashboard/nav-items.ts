import {
  Briefcase,
  FileText,
  LayoutDashboard,
  PanelsTopLeft,
  Settings,
  UserCog,
  Users,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  label: string
  href: string
  icon: LucideIcon
}

export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Overview', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Jobs', href: '/dashboard/jobs', icon: Briefcase },
  { label: 'Candidates', href: '/dashboard/candidates', icon: Users },
  { label: 'Resumes', href: '/dashboard/resumes', icon: FileText },
  { label: 'HR Team', href: '/dashboard/hr-team', icon: UserCog },
  { label: 'Widgets', href: '/dashboard/widgets', icon: PanelsTopLeft },
  { label: 'Settings', href: '/dashboard/settings', icon: Settings },
]

export const HR_NAV_ITEMS: readonly NavItem[] = [
  { label: 'Overview', href: '/hr/dashboard', icon: LayoutDashboard },
  { label: 'Candidates', href: '/hr/dashboard/candidates', icon: Users },
  { label: 'Resumes', href: '/hr/dashboard/resumes', icon: FileText },
]

export function isActivePath(pathname: string, href: string): boolean {
  if (href === '/dashboard' || href === '/hr/dashboard') return pathname === href
  return pathname === href || pathname.startsWith(`${href}/`)
}
