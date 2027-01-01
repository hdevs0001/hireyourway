'use client'

import { useId } from 'react'
import { useController, useWatch, type Control, type FieldErrors, type UseFormRegister } from 'react-hook-form'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { useWidgets } from '@/hooks/use-widgets'
import { JOB_LIMITS, type JobFormValues } from '@/lib/jobs/schema'
import { DescriptionEditor } from './description-editor'
import { WidgetSelect } from './widget-select'

/** Title, description and widget: shared by the create form and edit dialog. */
export function JobFields({
  register,
  control,
  errors,
  widgets,
  widgetLockedReason,
  widgetHint,
  editing,
}: {
  register: UseFormRegister<JobFormValues>
  control: Control<JobFormValues>
  errors: FieldErrors<JobFormValues>
  widgets: ReturnType<typeof useWidgets>
  /** When set, the widget cannot be changed and this explains why. */
  widgetLockedReason?: string
  widgetHint?: string
  editing?: boolean
}) {
  const id = useId()
  const { field: widget } = useController({ control, name: 'widgetId' })
  const description = useWatch({ control, name: 'description' })
  const hint = widgetLockedReason ?? widgetHint
  const describe = (name: keyof JobFormValues, withHint?: boolean) =>
    [errors[name] && `${id}-${name}-error`, withHint && `${id}-${name}-hint`]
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
          className="h-11 transition-all"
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
        <DescriptionEditor
          field={register('description')}
          empty={!description}
          id={`${id}-description`}
          required
          maxLength={JOB_LIMITS.descriptionMax}
          placeholder="Responsibilities, requirements, location..."
          aria-invalid={!!errors.description}
          aria-describedby={describe('description')}
        />
        {message('description')}
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-widgetId`}>Select Widget</Label>
        <WidgetSelect
          id={`${id}-widgetId`}
          value={widget.value}
          onChange={widget.onChange}
          source={widgets}
          editing={editing}
          disabled={!!widgetLockedReason}
          invalid={!!errors.widgetId}
          describedBy={describe('widgetId', !!hint)}
        />
        {hint && (
          <p id={`${id}-widgetId-hint`} className="text-sm text-[#6B6880]">
            {hint}
          </p>
        )}
        {message('widgetId')}
      </div>
    </>
  )
}
