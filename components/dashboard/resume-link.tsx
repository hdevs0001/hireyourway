'use client'

import { BrandDots } from "@/components/ui/hireyourway-loader";
import { useState } from 'react'
import { ExternalLink } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { getResumeUrl } from '@/lib/api'
import { cn } from '@/lib/utils'
import { PRESSABLE } from './motion'

export function ResumeLink({ id, name }: { id: string; name: string }) {
  const [pending, setPending] = useState(false)

  async function openResume() {
    // Open the tab synchronously so popup blockers allow it, then point it at the signed URL.
    const tab = window.open('about:blank', '_blank')
    if (tab) tab.opener = null
    setPending(true)
    try {
      const { url } = await getResumeUrl(id)
      if (tab) tab.location.href = url
      else window.location.assign(url)
    } catch (error) {
      tab?.close()
      toast.error(
        error instanceof Error ? error.message : 'Could not open this resume.',
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={openResume}
      disabled={pending}
      aria-label={`View resume for ${name}`}
      className={cn('group/resume h-11 px-4', PRESSABLE)}
    >
      {pending ? (
        <BrandDots />
      ) : (
        <ExternalLink
          aria-hidden="true"
          className="transition-transform motion-safe:group-hover/resume:-translate-y-0.5 motion-safe:group-hover/resume:translate-x-0.5"
        />
      )}
      View resume
    </Button>
  )
}
