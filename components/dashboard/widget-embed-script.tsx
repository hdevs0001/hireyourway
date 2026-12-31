'use client'

import { useEffect, useRef, useState } from 'react'
import { Check, Copy, Info } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { allowedOrigins } from '@/lib/embed/origin'
import type { WidgetRecord } from '@/types/dashboard'

const escapeAttribute = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

function embedSnippet(widgetId: string) {
  // Only rendered in the browser, after the widgets have loaded.
  const appOrigin = new URL(
    process.env.NEXT_PUBLIC_HIRE_YOUR_WAY || window.location.origin,
  ).origin
  return `<div id="hireyourway-widget"></div>

<script
  src="${appOrigin}/widget.js"
  data-widget-id="${escapeAttribute(widgetId)}"
></script>`
}

/** Colours tags, attribute names and quoted values. */
function Highlighted({ code }: { code: string }) {
  return code.split(/("[^"]*"|<\/?[a-z]+|\/?>|[a-z-]+(?==))/).map((part, i) => {
    if (!part) return null
    const color = part.startsWith('"')
      ? 'text-[#157A4F]'
      : /^(<|>|\/>)/.test(part)
        ? 'text-[#5B4BFF]'
        : i % 2
          ? 'text-[#9A6406]'
          : undefined
    return (
      <span key={i} className={color}>
        {part}
      </span>
    )
  })
}

export function WidgetEmbedScript({ widget }: { widget: WidgetRecord }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const snippet = embedSnippet(widget.widgetId)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  async function copy() {
    try {
      await navigator.clipboard.writeText(snippet)
    } catch {
      toast.error('Could not copy. Select the script and copy it manually.')
      return
    }
    window.clearTimeout(timer.current)
    setCopied(true)
    timer.current = window.setTimeout(() => setCopied(false), 2000)
    toast.success('Embed script copied successfully.')
  }

  const notice = !widget.isActive
    ? 'This widget is inactive, so the script will not show any jobs.'
    : allowedOrigins(widget.allowedDomains).length === 0
      ? 'Add your website under Domains & Name. Until then, no website can use this script.'
      : null

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="font-heading text-xl font-semibold break-words text-[#17142B]">
          Embed script — {widget.widgetName || 'Untitled widget'}
        </h2>
        <p className="text-sm text-[#6B6880]">
          Copy this script and add it to your website.
        </p>
      </div>

      {notice && (
        <p className="flex items-start gap-2 rounded-2xl bg-[#FDF0D5] p-3 text-sm text-[#7A4F05]">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {notice}
        </p>
      )}

      <div className="overflow-hidden rounded-2xl border border-[#E8E1D6] bg-[#FBF8F3]">
        <div className="flex items-center justify-between gap-3 border-b border-[#E8E1D6] py-2 pr-2 pl-4">
          <span className="text-xs font-semibold tracking-wide text-[#6B6880] uppercase">
            HTML
          </span>
          <Button
            variant="outline"
            onClick={copy}
            className="h-9 w-28 cursor-pointer bg-white transition-all hover:-translate-y-0.5 hover:shadow-md motion-reduce:transform-none"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={copied ? 'copied' : 'copy'}
                className={`inline-flex items-center gap-1.5 ${copied ? 'text-[#157A4F]' : ''}`}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.12 }}
              >
                {copied ? (
                  <Check className="size-4" aria-hidden="true" />
                ) : (
                  <Copy className="size-4" aria-hidden="true" />
                )}
                {copied ? 'Copied!' : 'Copy'}
              </motion.span>
            </AnimatePresence>
          </Button>
        </div>
        <pre
          tabIndex={0}
          aria-label="Embed script"
          className="overflow-x-auto p-4 font-mono text-sm leading-relaxed text-[#17142B]"
        >
          <code>
            <Highlighted code={snippet} />
          </code>
        </pre>
      </div>
    </div>
  )
}
