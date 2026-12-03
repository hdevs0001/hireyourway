'use client'

import { useEffect } from 'react'
import Lenis from 'lenis'

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    let lenis: Lenis | undefined
    let frame = 0
    const setup = () => {
      lenis?.destroy()
      cancelAnimationFrame(frame)
      if (media.matches) return
      lenis = new Lenis({ lerp: 0.1, smoothWheel: true })
      const raf = (time: number) => { lenis?.raf(time); frame = requestAnimationFrame(raf) }
      frame = requestAnimationFrame(raf)
    }
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]')
      if (!link || link.hash === '#') return
      const target = document.getElementById(link.hash.slice(1))
      if (!target) return
      event.preventDefault()
      if (lenis) lenis.scrollTo(target, { offset: -80 })
      else target.scrollIntoView({ behavior: 'auto' })
      history.replaceState(null, '', link.hash)
    }
    setup()
    media.addEventListener('change', setup)
    document.addEventListener('click', onClick)
    return () => { media.removeEventListener('change', setup); document.removeEventListener('click', onClick); cancelAnimationFrame(frame); lenis?.destroy() }
  }, [])
  return <>{children}</>
}
