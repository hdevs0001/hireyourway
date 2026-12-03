'use client'

import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react'
import { ArrowRight, MoveUpRight } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'

export function Brand({ light = false }: { light?: boolean }) { return <a href="#home" className={`brand ${light ? 'brand-light' : ''}`} aria-label="HireYourWay home"><span className="brand-mark"><MoveUpRight size={20} strokeWidth={2.5}/></span><span>HireYourWay<span className="brand-dot">.</span></span></a> }
export function Action({ children, href, secondary = false, inverse = false, arrow = false }: { children: ReactNode; href: string; secondary?: boolean; inverse?: boolean; arrow?: boolean }) { return <Link href={href} className={`action ${secondary ? 'action-secondary' : ''} ${inverse ? 'action-inverse' : ''}`}>{children}{arrow && <ArrowRight size={17}/>}</Link> }
export function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) { const reduced = useReducedMotion(); return <motion.div className={className} initial={reduced ? false : { opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.6, ease: 'easeOut', delay }}>{children}</motion.div> }
export function SectionHeading({ eyebrow, title, description, centered = false }: { eyebrow: string; title: string; description?: string; centered?: boolean }) { return <Reveal className={`section-heading ${centered ? 'centered' : ''}`}><span className="eyebrow"><span className="eyebrow-dot"/>{eyebrow}</span><h2>{title}</h2>{description && <p>{description}</p>}</Reveal> }
export function ProgressBar() { const { scrollYProgress } = useScroll(); const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30 }); return <motion.div className="progress-bar" style={{ scaleX }} aria-hidden="true"/> }
