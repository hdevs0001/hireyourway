'use client'

import { motion, useReducedMotion } from 'motion/react'

export default function DashboardTemplate({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="flex flex-col gap-6"
    >
      {children}
    </motion.div>
  )
}
