'use client'

import { motion } from 'motion/react'

import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface LiftCardProps {
  children: React.ReactNode
  className?: string
  lift?: boolean
}

export function LiftCard({ children, className, lift = true }: LiftCardProps) {
  return (
    <motion.div
      whileHover={lift ? { y: -3 } : undefined}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="h-full"
    >
      <Card className={cn('h-full', className)}>{children}</Card>
    </motion.div>
  )
}
