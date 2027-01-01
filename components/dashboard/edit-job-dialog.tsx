'use client'

import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useWidgets } from '@/hooks/use-widgets'
import { ApiError, updateJob } from '@/lib/api'
import { jobEditFormSchema, type JobFormValues } from '@/lib/jobs/schema'
import type { JobRecord, UpdateJobPayload } from '@/types/dashboard'
import { JobFields } from './job-fields'
import { PRESSABLE } from './motion'

export function EditJobDialog({
  job,
  onClose,
  onSaved,
}: {
  job: JobRecord
  onClose: () => void
  onSaved: (job: JobRecord) => void
}) {
  const widgets = useWidgets()
  const {
    register,
    control,
    resetField,
    handleSubmit,
    formState: { errors, isSubmitting, dirtyFields },
  } = useForm<JobFormValues>({
    resolver: zodResolver(jobEditFormSchema),
    // Read once on open, so a background refresh never overwrites typing.
    defaultValues: {
      title: job.title,
      description: job.description,
      widgetId: job.widgetId ?? '',
    },
  })

  const locked = !!job.widgetId && job.applicationCount > 0
  // An application can arrive while the dialog is open: drop an unsaved choice.
  useEffect(() => {
    if (locked) resetField('widgetId')
  }, [locked, resetField])

  async function onSubmit(values: JobFormValues) {
    // Send only what was edited, so changes made elsewhere are not undone.
    const changes: UpdateJobPayload = {}
    if (dirtyFields.title) changes.title = values.title
    if (dirtyFields.description) changes.description = values.description
    if (dirtyFields.widgetId && values.widgetId) {
      changes.widgetId = values.widgetId
    }
    if (Object.keys(changes).length === 0) return onClose()

    try {
      onSaved(await updateJob(job.id, changes))
      toast.success('Job updated successfully.')
      onClose()
    } catch (error) {
      // Applications arrived meanwhile: put the widget back so the text can
      // still be saved.
      if (error instanceof ApiError && error.status === 409) {
        resetField('widgetId')
      }
      toast.error(
        error instanceof Error ? error.message : 'Could not update the job.',
      )
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !isSubmitting && onClose()}>
      <DialogContent
        className="max-h-[90dvh] max-w-2xl overflow-y-auto"
        data-lenis-prevent
      >
        <DialogHeader>
          <DialogTitle>Edit job</DialogTitle>
          <DialogDescription>
            Changes are visible to applicants as soon as you save.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
          noValidate
        >
          <fieldset disabled={isSubmitting} className="flex min-w-0 flex-col gap-4">
            <JobFields
              register={register}
              control={control}
              errors={errors}
              widgets={widgets}
              editing
              widgetLockedReason={
                locked
                  ? 'This job has applications, so it stays on its widget: moving it would break the history of where people applied. You can still edit the title and description.'
                  : undefined
              }
              widgetHint={
                !job.widgetId && job.applicationCount > 0
                  ? 'This job has applications. It can be assigned only if they all came through one widget, and only to that widget. If they came through several, create a new job instead.'
                  : undefined
              }
            />
          </fieldset>
          <Button
            type="submit"
            disabled={isSubmitting}
            className={`h-11 ${PRESSABLE}`}
          >
            {isSubmitting && (
              <Loader2 className="animate-spin" aria-hidden="true" />
            )}
            Save changes
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
