'use client'

import { useState } from 'react'
import { ExternalLink, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { getResumeUrl } from '@/lib/api'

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
      className="h-11 px-4"
    >
      {pending ? (
        <Loader2 className="animate-spin" aria-hidden="true" />
      ) : (
        <ExternalLink aria-hidden="true" />
      )}
      View resume
    </Button>
  )
}
