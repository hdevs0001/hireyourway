'use client'

import Link from 'next/link'

import { HireYourWayLogo } from '@/components/brand/hireyourway-logo'
import { homePath, useSession } from '@/hooks/use-session'
import { cn } from '@/lib/utils'

interface LogoProps {
  showWordmark?: boolean
  className?: string
}

export function Logo({ showWordmark = true, className }: LogoProps) {
  const { role } = useSession()

  return (
    <Link
      href={homePath(role)}
      aria-label="HireYourWay home"
      className={cn(
        'flex min-h-11 items-center rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-[#5B4BFF]/40',
        className,
      )}
    >
      <HireYourWayLogo symbolOnly={!showWordmark} />
    </Link>
  )
}
