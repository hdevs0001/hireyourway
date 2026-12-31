'use client'

import { useId } from 'react'
import type { FieldErrors, UseFormRegister } from 'react-hook-form'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { JOB_LIMITS, type JobFormValues } from '@/lib/jobs/schema'

/** Title, description and prompt: shared by the create form and edit dialog. */
export function JobFields({
  register,
  errors,
}: {
  register: UseFormRegister<JobFormValues>
  errors: FieldErrors<JobFormValues>
}) {
  const id = useId()
  const describe = (name: keyof JobFormValues, hint?: boolean) =>
    [errors[name] && `${id}-${name}-error`, hint && `${id}-${name}-hint`]
      .filter(Boolean)
      .join(' ') || undefined
  const message = (name: keyof JobFormValues) =>
    errors[name] && (
      <p
        id={`${id}-${name}-error`}
        role="alert"
        className="text-sm text-[#B5303A]"
      >
        {errors[name].message}
      </p>
    )

  return (
    <>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-title`}>Job title</Label>
        <Input
          id={`${id}-title`}
          className="h-11"
          required
          maxLength={JOB_LIMITS.titleMax}
          placeholder="e.g. Frontend Developer"
          aria-invalid={!!errors.title}
          aria-describedby={describe('title')}
          {...register('title')}
        />
        {message('title')}
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-description`}>Job description</Label>
        <Textarea
          id={`${id}-description`}
          className="min-h-40"
          required
          maxLength={JOB_LIMITS.descriptionMax}
          placeholder="Responsibilities, requirements, location..."
          aria-invalid={!!errors.description}
          aria-describedby={describe('description')}
          {...register('description')}
        />
        {message('description')}
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-customPrompt`}>
          Custom AI evaluation prompt
          <span className="font-normal text-[#6B6880]">(optional)</span>
        </Label>
        <Textarea
          id={`${id}-customPrompt`}
          maxLength={JOB_LIMITS.promptMax}
          aria-invalid={!!errors.customPrompt}
          aria-describedby={describe('customPrompt', true)}
          {...register('customPrompt')}
        />
        <p id={`${id}-customPrompt-hint`} className="text-sm text-[#6B6880]">
          Leave empty to use the default prompt. Saving a prompt does not run an
          evaluation.
        </p>
        {message('customPrompt')}
      </div>
    </>
  )
}
