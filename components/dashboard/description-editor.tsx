'use client'

import { useRef, useState } from 'react'
import { List, ListOrdered, RemoveFormatting } from 'lucide-react'
import { motion } from 'motion/react'
import type { UseFormRegisterReturn } from 'react-hook-form'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { DESCRIPTION_TEXT } from '@/lib/jobs/description-style'
import {
  activeList,
  clearList,
  continueList,
  toggleList,
  type Edit,
  type ListKind,
} from '@/lib/jobs/list-format'
import { JOB_LIMITS } from '@/lib/jobs/schema'
import { cn } from '@/lib/utils'
import { PRESSABLE } from './motion'

const LISTS = [
  { kind: 'bullet', label: 'Bullet list', icon: List },
  { kind: 'number', label: 'Numbered list', icon: ListOrdered },
] as const

/** A plain textarea with list shortcuts. It stores text, never markup. */
export function DescriptionEditor({
  field,
  empty,
  ...props
}: { field: UseFormRegisterReturn; empty: boolean } & React.ComponentProps<'textarea'>) {
  const textarea = useRef<HTMLTextAreaElement | null>(null)
  const [active, setActive] = useState<ListKind | null>(null)
  const { ref, onChange, ...rest } = field
  // A form reset clears the text without any event from the textarea.
  const current = empty ? null : active

  function syncActive() {
    const el = textarea.current
    if (el) setActive(activeList(el.value, el.selectionStart, el.selectionEnd))
  }

  function apply(edit: Edit) {
    const el = textarea.current
    if (!el || el.matches(':disabled')) return
    const length = el.value.length - (edit.to - edit.from) + edit.text.length
    if (length > JOB_LIMITS.descriptionMax) {
      toast.error('The description is at its length limit.')
      return
    }
    el.focus()
    el.setSelectionRange(edit.from, edit.to)
    // execCommand keeps Ctrl+Z working; fall back where it is unsupported.
    const inserted = edit.text
      ? document.execCommand('insertText', false, edit.text)
      : edit.from === edit.to || document.execCommand('delete')
    if (!inserted) {
      el.setRangeText(edit.text, edit.from, edit.to, 'end')
      el.dispatchEvent(new Event('input', { bubbles: true }))
    }
    el.setSelectionRange(edit.selectionStart, edit.selectionEnd)
    syncActive()
  }

  function withSelection(
    change: (value: string, start: number, end: number) => Edit,
  ) {
    const el = textarea.current
    if (el) apply(change(el.value, el.selectionStart, el.selectionEnd))
  }

  const toolButton = (pressed: boolean) =>
    cn(
      PRESSABLE,
      'transition-all',
      pressed && 'border-[#5B4BFF] bg-[#ECE9FF] text-[#5B4BFF]',
    )

  return (
    <div className="flex flex-col gap-2">
      <div
        role="toolbar"
        aria-label="Description formatting"
        className="flex flex-wrap gap-2"
      >
        {LISTS.map(({ kind, label, icon: Icon }) => (
          <Button
            key={kind}
            type="button"
            variant="outline"
            size="sm"
            className={toolButton(current === kind)}
            aria-pressed={current === kind}
            // Keeps the textarea selection while the button is clicked.
            onMouseDown={(event) => event.preventDefault()}
            onClick={() =>
              withSelection((value, start, end) =>
                toggleList(value, start, end, kind),
              )
            }
          >
            <motion.span
              aria-hidden="true"
              animate={{ scale: current === kind ? 1.15 : 1 }}
            >
              <Icon className="size-4" />
            </motion.span>
            {label}
          </Button>
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={toolButton(false)}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => withSelection(clearList)}
        >
          <RemoveFormatting aria-hidden="true" />
          Clear formatting
        </Button>
      </div>
      <Textarea
        {...props}
        {...rest}
        ref={(element) => {
          ref(element)
          textarea.current = element
        }}
        className={cn('min-h-64 transition-all', DESCRIPTION_TEXT)}
        onChange={(event) => {
          void onChange(event)
          syncActive()
        }}
        onSelect={syncActive}
        onKeyDown={(event) => {
          const el = event.currentTarget
          if (
            event.key !== 'Enter' ||
            event.shiftKey ||
            event.ctrlKey ||
            event.metaKey ||
            event.nativeEvent.isComposing ||
            el.selectionStart !== el.selectionEnd
          ) {
            return
          }
          const edit = continueList(el.value, el.selectionStart)
          if (!edit) return
          event.preventDefault()
          apply(edit)
        }}
      />
    </div>
  )
}
