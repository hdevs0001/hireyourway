'use client'

import { useEffect, useState } from 'react'
import { Menu, ArrowRight } from 'lucide-react'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { navLinks } from '@/lib/constants'
import { Action, Brand, ProgressBar } from './Shared'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  useEffect(() => { const update = () => setScrolled(window.scrollY > 20); update(); window.addEventListener('scroll', update, { passive: true }); return () => window.removeEventListener('scroll', update) }, [])
  return <><ProgressBar/><header className={`site-header ${scrolled ? 'scrolled' : ''}`}><div className="nav-wrap container"><Brand/><nav className="desktop-nav" aria-label="Main navigation">{navLinks.map(link => <a key={link.href} href={link.href}>{link.label}</a>)}</nav><div className="nav-actions"><a href="/login" className="login-link">Login</a><Action href="/signup" arrow>Get Started</Action></div><div className="mobile-nav"><Sheet open={menuOpen} onOpenChange={setMenuOpen}><SheetTrigger className="menu-trigger" aria-label="Open navigation menu"><Menu size={24}/></SheetTrigger><SheetContent side="right" className="mobile-sheet"><SheetTitle className="sr-only">Navigation menu</SheetTitle><Brand/><nav aria-label="Mobile navigation">{navLinks.map(link => <a key={link.href} href={link.href} onClick={() => setMenuOpen(false)}>{link.label}<ArrowRight size={17}/></a>)}</nav><div className="mobile-actions"><Action href="/signup" arrow>Get Started</Action><Action href="/login" secondary>Login</Action></div></SheetContent></Sheet></div></div></header></>
}
