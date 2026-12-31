'use client'

import Link from 'next/link'
import { Route } from 'lucide-react'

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
        'flex min-h-11 items-center gap-2.5 rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-[#5B4BFF]/40',
        className,
      )}
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#5B4BFF] text-white shadow-sm">
        <Route className="size-5" aria-hidden="true" />
      </span>
      {showWordmark && (
        <span className="font-heading text-lg font-bold tracking-tight text-[#17142B]">
          HireYourWay
        </span>
      )}
    </Link>
  )
}
