'use client'

import { RefreshCw, TriangleAlert } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { EmptyState } from './empty-state'

interface ErrorStateProps {
  message?: string
  onRetry: () => void
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div role="alert">
      <EmptyState
        tone="error"
        icon={TriangleAlert}
        title="We couldn't load this"
        description={message ?? 'Something went wrong. Please try again.'}
        action={
          <Button variant="outline" onClick={onRetry}>
            <RefreshCw aria-hidden="true" />
            Try again
          </Button>
        }
      />
    </div>
  )
}
