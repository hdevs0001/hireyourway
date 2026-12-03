'use client'

import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useRef } from 'react'
import { copy, steps } from '@/lib/constants'
import { Reveal, SectionHeading } from './Shared'
import DashboardMockup from './DashboardMockup'

export function HowItWorks() { const ref = useRef<HTMLDivElement>(null); const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end center'] }); const reduced = useReducedMotion(); return <section id="how-it-works" className="section process-section"><div className="container"><SectionHeading {...copy.steps} centered/><div className="step-grid" ref={ref}><svg className="step-line" viewBox="0 0 1000 2" preserveAspectRatio="none" aria-hidden="true"><motion.path d="M0 1H1000" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="7 9" style={{ pathLength: reduced ? 1 : scrollYProgress }}/></svg>{steps.map((step, i) => <Reveal key={step.title} delay={i * .08} className="step"><div className="step-number"><span>0{i + 1}</span></div><h3>{step.title}</h3><p>{step.description}</p></Reveal>)}</div></div></section> }
export function DashboardPreview() { const ref = useRef<HTMLDivElement>(null); const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] }); const rotateX = useTransform(scrollYProgress, [0, 1], [7, 0]); const reduced = useReducedMotion(); return <section className="section dashboard-section"><div className="container"><SectionHeading {...copy.dashboard} centered/><motion.div ref={ref} className="dashboard-showcase" style={{ rotateX: reduced ? 0 : rotateX }}>
  {/* Replace this illustrative mockup with a real screenshot using next/image when available. */}<DashboardMockup/></motion.div><p className="sample-caption">Sample data shown for illustration.</p></div></section> }
