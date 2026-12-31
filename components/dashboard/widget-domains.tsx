'use client'

import { useRef, useState } from 'react'
import { Loader2, Pencil, Plus, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { allowedOrigins, parseDomainInput } from '@/lib/embed/origin'
import { WIDGET_LIMITS } from '@/lib/widgets/schema'
import type { UpdateWidgetPayload, WidgetRecord } from '@/types/dashboard'

interface Props {
  widget: WidgetRecord
  saving: boolean
  /** Resolves to false when the change was not saved. */
  onUpdate: (changes: UpdateWidgetPayload, message: string) => Promise<boolean>
}

const fade = {
  initial: { opacity: 0, y: 4 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -4 },
  transition: { duration: 0.15 },
}

export function WidgetDomains(props: Props) {
  return (
    <div className="flex flex-col gap-6">
      <WidgetName {...props} />
      <AllowedDomains {...props} />
    </div>
  )
}

function WidgetName({ widget, saving, onUpdate }: Props) {
  const [draft, setDraft] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const name = widget.widgetName || 'Untitled widget'

  function close() {
    setDraft(null)
    setError(null)
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    const value = draft?.trim()
    if (!value) return setError('Enter a widget name.')
    if (value === widget.widgetName) return close()
    if (await onUpdate({ widgetName: value }, 'Widget name updated.')) close()
  }

  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-sm font-semibold text-[#6B6880]">Widget name</h2>
      <AnimatePresence mode="wait" initial={false}>
        {draft === null ? (
          <motion.button
            key="view"
            type="button"
            {...fade}
            onClick={() => setDraft(widget.widgetName ?? '')}
            className="group flex w-fit max-w-full cursor-pointer items-center gap-2 rounded-lg text-left outline-none focus-visible:ring-3 focus-visible:ring-[#5B4BFF]/40"
          >
            <span className="font-heading text-lg font-semibold break-all text-[#17142B]">
              {name}
            </span>
            <span className="shrink-0 text-sm text-[#6B6880]">(click to edit)</span>
            <Pencil
              className="size-4 shrink-0 text-[#6B6880] transition-colors group-hover:text-[#5B4BFF]"
              aria-hidden="true"
            />
          </motion.button>
        ) : (
          <motion.form
            key="edit"
            {...fade}
            onSubmit={submit}
            onKeyDown={(event) => event.key === 'Escape' && close()}
            className="flex flex-col gap-2 sm:flex-row"
            noValidate
          >
            <Input
              autoFocus
              value={draft}
              maxLength={WIDGET_LIMITS.nameMax}
              onChange={(event) => {
                setDraft(event.target.value)
                setError(null)
              }}
              disabled={saving}
              aria-label="Widget name"
              aria-invalid={!!error}
              className="h-11 sm:max-w-sm"
            />
            <div className="flex gap-2">
              <Button type="submit" disabled={saving} className="h-11 cursor-pointer px-5">
                {saving && <Loader2 className="animate-spin" aria-hidden="true" />}
                Save
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={saving}
                onClick={close}
                className="h-11 cursor-pointer px-5"
              >
                Cancel
              </Button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
      {error && (
        <p role="alert" className="text-sm text-[#B5303A]">
          {error}
        </p>
      )}
    </section>
  )
}

function AllowedDomains({ widget, saving, onUpdate }: Props) {
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const domains = [...new Set(allowedOrigins(widget.allowedDomains))]

  const save = (next: string[], message: string) =>
    onUpdate(
      { allowedDomains: next, expectedDomains: widget.allowedDomains },
      message,
    )

  async function add(event: React.FormEvent) {
    event.preventDefault()
    if (saving) return
    const parsed = parseDomainInput(value)
    if (parsed.origin === undefined) return setError(parsed.error)
    if (domains.includes(parsed.origin)) {
      return setError(`${parsed.origin} is already on the list.`)
    }
    if (domains.length >= WIDGET_LIMITS.domainsMax) {
      return setError('A widget can have at most 50 domains.')
    }
    if (await save([...domains, parsed.origin], 'Domain added successfully.')) {
      setValue('')
    }
  }

  async function remove(domain: string) {
    const next = domains.filter((entry) => entry !== domain)
    if (await save(next, 'Domain removed successfully.')) {
      // The focused button is gone with its row.
      inputRef.current?.focus()
    }
  }

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 className="font-heading text-xl font-semibold text-[#17142B]">
          Allowed domains
        </h2>
        <p className="text-sm text-[#6B6880]">
          Only websites listed here can use this widget.
        </p>
      </div>

      <form onSubmit={add} className="flex gap-2" noValidate>
        <Input
          ref={inputRef}
          value={value}
          onChange={(event) => {
            setValue(event.target.value)
            setError(null)
          }}
          placeholder="example.com"
          aria-label="Domain"
          aria-invalid={!!error}
          aria-describedby={error ? 'domain-error' : undefined}
          autoCapitalize="none"
          autoComplete="off"
          spellCheck={false}
          className="h-11"
        />
        <Button type="submit" disabled={saving} className="h-11 cursor-pointer px-5">
          {saving ? (
            <Loader2 className="animate-spin" aria-hidden="true" />
          ) : (
            <Plus aria-hidden="true" />
          )}
          Add
        </Button>
      </form>
      {error && (
        <p id="domain-error" role="alert" className="text-sm text-[#B5303A]">
          {error}
        </p>
      )}

      <ul className="flex flex-col">
        <AnimatePresence initial={false}>
          {domains.map((domain) => (
            <motion.li
              key={domain}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.18 }}
              className="overflow-hidden"
            >
              <div className="mb-2 flex items-center justify-between gap-3 rounded-2xl border border-[#E8E1D6] py-1.5 pr-1.5 pl-4 transition-colors hover:bg-[#FBF8F3]">
                <span className="min-w-0 font-mono text-sm break-all text-[#17142B]">
                  {domain}
                </span>
                <button
                  type="button"
                  onClick={() => remove(domain)}
                  disabled={saving}
                  aria-label={`Remove ${domain}`}
                  className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#6B6880] transition-colors outline-none hover:bg-[#FCE4E5] hover:text-[#B5303A] focus-visible:ring-3 focus-visible:ring-[#5B4BFF]/40 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {domains.length === 0 && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-2xl border border-dashed border-[#E8E1D6] p-6 text-center text-sm text-[#6B6880]"
        >
          No allowed domains configured yet.
        </motion.p>
      )}
    </section>
  )
}
