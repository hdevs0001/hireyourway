'use client'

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
import { updateJob } from '@/lib/api'
import { jobFormSchema, type JobFormValues } from '@/lib/jobs/schema'
import type { JobRecord, UpdateJobPayload } from '@/types/dashboard'
import { JobFields } from './job-fields'

export function EditJobDialog({
  job,
  onClose,
  onSaved,
}: {
  job: JobRecord
  onClose: () => void
  onSaved: (job: JobRecord) => void
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, dirtyFields },
  } = useForm<JobFormValues>({
    resolver: zodResolver(jobFormSchema),
    // Read once on open, so a background refresh never overwrites typing.
    defaultValues: {
      title: job.title,
      description: job.description,
      customPrompt: job.customPrompt ?? '',
    },
  })

  async function onSubmit(values: JobFormValues) {
    // Send only what was edited, so changes made elsewhere are not undone.
    const changes: UpdateJobPayload = {}
    if (dirtyFields.title) changes.title = values.title
    if (dirtyFields.description) changes.description = values.description
    if (dirtyFields.customPrompt) changes.customPrompt = values.customPrompt
    if (Object.keys(changes).length === 0) return onClose()

    try {
      onSaved(await updateJob(job.id, changes))
      toast.success('Job updated successfully.')
      onClose()
    } catch (error) {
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
          <JobFields register={register} errors={errors} />
          <Button type="submit" disabled={isSubmitting} className="h-11">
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
