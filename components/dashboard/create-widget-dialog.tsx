'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import type { z } from 'zod'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createWidget } from '@/lib/api'
import { createWidgetSchema, WIDGET_LIMITS } from '@/lib/widgets/schema'
import type { WidgetRecord } from '@/types/dashboard'

type Values = z.infer<typeof createWidgetSchema>

export function CreateWidgetDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated: (widget: WidgetRecord) => void
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(createWidgetSchema),
    defaultValues: { widgetName: '' },
  })

  async function onSubmit(values: Values) {
    try {
      onCreated(await createWidget(values))
      onOpenChange(false)
      toast.success('Widget created successfully.')
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not create the widget.',
      )
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => !isSubmitting && onOpenChange(next)}
      // Cleared after the exit animation, so the text does not vanish early.
      onOpenChangeComplete={(next) => !next && reset()}
    >
      <DialogContent className="motion-reduce:transition-none">
        <DialogHeader>
          <DialogTitle>Create widget</DialogTitle>
          <DialogDescription>
            Give it a name you will recognise, such as the page it goes on.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-5"
          noValidate
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="widgetName">Widget Name</Label>
            <Input
              id="widgetName"
              className="h-11"
              placeholder="Careers Page Widget"
              maxLength={WIDGET_LIMITS.nameMax}
              autoComplete="off"
              aria-invalid={!!errors.widgetName}
              aria-describedby={errors.widgetName ? 'widgetName-error' : undefined}
              disabled={isSubmitting}
              {...register('widgetName')}
            />
            {errors.widgetName && (
              <p id="widgetName-error" className="text-sm text-[#B5303A]">
                {errors.widgetName.message}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              className="h-11 cursor-pointer px-5"
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="h-11 cursor-pointer px-5 hover:-translate-y-0.5"
              disabled={isSubmitting}
            >
              {isSubmitting && (
                <Loader2 className="animate-spin" aria-hidden="true" />
              )}
              Create Widget
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
