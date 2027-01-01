'use client'

import { useRef, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Briefcase, Loader2, Pencil, Plus } from 'lucide-react'
import { motion } from 'motion/react'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { useJobs } from '@/hooks/use-jobs'
import { useWidgets } from '@/hooks/use-widgets'
import { createJob, setJobActive } from '@/lib/api'
import { jobFormSchema, type JobFormValues } from '@/lib/jobs/schema'
import { cn } from '@/lib/utils'
import type { JobRecord } from '@/types/dashboard'
import { DataTable, type Column } from './data-table'
import { EditJobDialog } from './edit-job-dialog'
import { EmptyState } from './empty-state'
import { ErrorState } from './error-state'
import { JobFields } from './job-fields'
import { enter, PRESSABLE } from './motion'
import { PageHeader } from './page-header'
import { TableSkeleton } from './table-skeleton'
import { widgetLabel } from './widget-select'

export function JobsManagement() {
  const { jobs, error, refresh, save } = useJobs()
  const [editing, setEditing] = useState<JobRecord | null>(null)
  const [pendingIds, setPendingIds] = useState<ReadonlySet<string>>(new Set())
  // State updates are async; the ref blocks a second click in the same tick.
  const toggling = useRef(new Set<string>())

  async function toggleActive(job: JobRecord, isActive: boolean) {
    if (toggling.current.has(job.id)) return
    toggling.current.add(job.id)
    setPendingIds(new Set(toggling.current))
    try {
      save(await setJobActive(job.id, isActive))
      toast.success(
        `${job.title} was ${isActive ? 'activated' : 'deactivated'}.`,
      )
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Could not update this job.',
      )
    } finally {
      toggling.current.delete(job.id)
      setPendingIds(new Set(toggling.current))
    }
  }

  const columns: readonly Column<JobRecord>[] = [
    {
      id: 'title',
      header: 'Title',
      cell: (row) => (
        <span className="block max-w-xs truncate font-medium text-[#17142B]">
          {row.title}
        </span>
      ),
    },
    {
      id: 'widget',
      header: 'Widget',
      cell: (row) =>
        row.widgetId ? (
          <motion.span
            key={row.widgetId}
            className="inline-flex max-w-56 items-center gap-1.5 rounded-full bg-[#ECE9FF] px-3 py-1 text-sm font-medium text-[#17142B]"
            {...enter(0, 4)}
          >
            <span className="truncate">{widgetLabel(row.widgetName)}</span>
            {!row.widgetIsActive && (
              <span className="text-xs text-[#6B6880]">(inactive)</span>
            )}
          </motion.span>
        ) : (
          <Button
            variant="link"
            className="h-auto cursor-pointer p-0 text-[#B5303A]"
            onClick={() => setEditing(row)}
            aria-label={`Assign a widget to ${row.title}`}
          >
            Unassigned
          </Button>
        ),
    },
    {
      id: 'applications',
      header: 'Applications',
      cell: (row) => (
        <span className="tabular-nums">{row.applicationCount}</span>
      ),
    },
    {
      id: 'active',
      header: 'Status',
      cell: (row) => {
        const pending = pendingIds.has(row.id)
        return (
          <div className="inline-flex items-center gap-3">
            <Switch
              checked={row.isActive}
              disabled={pending}
              onCheckedChange={(checked) => toggleActive(row, checked)}
              aria-label={`${row.isActive ? 'Deactivate' : 'Activate'} ${row.title}`}
            />
            <span
              className={cn(
                'inline-flex w-16 items-center text-sm font-medium',
                row.isActive ? 'text-[#157A4F]' : 'text-[#6B6880]',
              )}
            >
              {pending ? (
                <Loader2
                  className="size-4 animate-spin"
                  aria-label="Saving"
                />
              ) : row.isActive ? (
                'Active'
              ) : (
                'Inactive'
              )}
            </span>
          </div>
        )
      },
    },
    {
      id: 'edit',
      header: 'Edit',
      cell: (row) => (
        <Button
          variant="outline"
          className={PRESSABLE}
          onClick={() => setEditing(row)}
          aria-label={`Edit ${row.title}`}
        >
          <Pencil aria-hidden="true" />
          Edit
        </Button>
      ),
    },
  ]

  let body: React.ReactNode
  if (!jobs) {
    body = error ? (
      <ErrorState message={error} onRetry={refresh} />
    ) : (
      <TableSkeleton rows={4} />
    )
  } else if (jobs.length === 0) {
    body = (
      <EmptyState
        icon={Briefcase}
        title="No jobs yet"
        description="Create your first job above to start receiving applications."
      />
    )
  } else {
    body = (
      <DataTable
        columns={columns}
        rows={jobs}
        getRowKey={(row) => row.id}
        caption="Job postings"
        animateRows
      />
    )
  }

  return (
    <>
      <PageHeader
        title="Jobs"
        description="Create and manage job postings across your recruitment widgets."
      />
      <CreateJobForm onCreated={save} />
      <Card>
        <CardContent>
          {jobs && error && (
            <p role="status" className="mb-3 text-sm text-[#B5303A]">
              Could not refresh. These figures may be out of date.
            </p>
          )}
          {jobs?.some((job) => !job.widgetId) && (
            <p role="status" className="mb-3 text-sm text-[#B5303A]">
              Unassigned jobs do not appear in any widget. Select
              “Unassigned” to choose one.
            </p>
          )}
          {body}
        </CardContent>
      </Card>
      {editing && (
        <EditJobDialog
          key={editing.id}
          // The live row, so that new applications lock the widget.
          job={jobs?.find((job) => job.id === editing.id) ?? editing}
          onClose={() => setEditing(null)}
          onSaved={save}
        />
      )}
    </>
  )
}

const EMPTY: JobFormValues = { title: '', description: '', widgetId: '' }

function CreateJobForm({ onCreated }: { onCreated: (job: JobRecord) => void }) {
  const widgets = useWidgets()
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<JobFormValues>({
    resolver: zodResolver(jobFormSchema),
    defaultValues: EMPTY,
  })

  const selectedId = useWatch({ control, name: 'widgetId' })
  const canCreate = !!widgets.widgets?.some(
    (widget) => widget.id === selectedId && widget.isActive,
  )

  async function onSubmit(values: JobFormValues) {
    try {
      onCreated(await createJob(values))
      reset(EMPTY)
      toast.success('Job created successfully.')
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not create the job.',
      )
    }
  }

  return (
    <motion.div {...enter()}>
    <Card>
      <CardHeader>
        <CardTitle>
          <h2 className="font-heading text-xl font-semibold text-[#17142B]">
            Create New Job
          </h2>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <fieldset disabled={isSubmitting} className="flex flex-col gap-4">
            <JobFields
              register={register}
              control={control}
              errors={errors}
              widgets={widgets}
            />
            <Button
              type="submit"
              disabled={!canCreate}
              className={cn('h-11 self-start px-5', PRESSABLE)}
            >
              {isSubmitting ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : (
                <Plus aria-hidden="true" />
              )}
              Create Job
            </Button>
          </fieldset>
        </form>
      </CardContent>
    </Card>
    </motion.div>
  )
}
