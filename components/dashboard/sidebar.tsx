'use client'

import { useEffect, useState } from 'react'
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'

import { cn } from '@/lib/utils'
import { SidebarBody } from './sidebar-body'

const EXPANDED_WIDTH = 272
const COLLAPSED_WIDTH = 88

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const query = window.matchMedia('(min-width: 1024px)')
    setCollapsed(!query.matches)
  }, [])

  return (
    <motion.aside
      aria-label="Sidebar"
      initial={false}
      animate={{ width: collapsed ? COLLAPSED_WIDTH : EXPANDED_WIDTH }}
      transition={{ duration: reduceMotion ? 0 : 0.25, ease: 'easeInOut' }}
      className="sticky top-0 hidden h-dvh shrink-0 overflow-hidden border-r border-[#E8E1D6] bg-white md:block"
    >
      <SidebarBody
        collapsed={collapsed}
        layoutPrefix="desktop"
        footerSlot={
          <button
            type="button"
            onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
            className={cn(
              'flex h-11 cursor-pointer items-center gap-3 rounded-full px-3.5 text-sm font-medium text-[#6B6880] outline-none transition-colors duration-150 hover:bg-[#F3ECE2] hover:text-[#17142B] focus-visible:ring-3 focus-visible:ring-[#5B4BFF]/40',
              collapsed && 'justify-center px-0',
            )}
          >
            {collapsed ? (
              <PanelLeftOpen className="size-5" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="size-5" aria-hidden="true" />
            )}
            <span className={cn(collapsed && 'sr-only')}>Collapse</span>
          </button>
        }
      />
    </motion.aside>
  )
}
