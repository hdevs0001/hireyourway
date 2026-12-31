'use client'

import { useRef, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Briefcase, Loader2, Pencil, Plus } from 'lucide-react'
import { useForm } from 'react-hook-form'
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
import { createJob, setJobActive } from '@/lib/api'
import { jobFormSchema, type JobFormValues } from '@/lib/jobs/schema'
import { cn } from '@/lib/utils'
import type { JobRecord } from '@/types/dashboard'
import { DataTable, type Column } from './data-table'
import { EditJobDialog } from './edit-job-dialog'
import { EmptyState } from './empty-state'
import { ErrorState } from './error-state'
import { JobFields } from './job-fields'
import { PageHeader } from './page-header'
import { TableSkeleton } from './table-skeleton'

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
      id: 'applications',
      header: 'Applications',
      cell: (row) => (
        <span className="tabular-nums">{row.applicationCount}</span>
      ),
    },
    {
      id: 'prompt',
      header: 'Custom Prompt',
      cell: (row) =>
        row.customPrompt ? (
          <Button
            variant="link"
            className="h-auto cursor-pointer p-0 text-[#5B4BFF]"
            onClick={() => setEditing(row)}
            aria-label={`View custom prompt for ${row.title}`}
          >
            Custom prompt
          </Button>
        ) : (
          <span className="text-[#6B6880]">Using default</span>
        ),
    },
    {
      id: 'active',
      header: 'Active',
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
          className="cursor-pointer"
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
      />
    )
  }

  return (
    <>
      <PageHeader
        title="Jobs"
        description="Manage job postings and their AI evaluation prompts."
      />
      <CreateJobForm onCreated={save} />
      <Card>
        <CardContent>
          {jobs && error && (
            <p role="status" className="mb-3 text-sm text-[#B5303A]">
              Could not refresh. These figures may be out of date.
            </p>
          )}
          {body}
        </CardContent>
      </Card>
      {editing && (
        <EditJobDialog
          key={editing.id}
          job={editing}
          onClose={() => setEditing(null)}
          onSaved={save}
        />
      )}
    </>
  )
}

const EMPTY: JobFormValues = { title: '', description: '', customPrompt: '' }

function CreateJobForm({ onCreated }: { onCreated: (job: JobRecord) => void }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<JobFormValues>({
    resolver: zodResolver(jobFormSchema),
    defaultValues: EMPTY,
  })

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
            <JobFields register={register} errors={errors} />
            <Button type="submit" className="h-11 self-start px-5">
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
  )
}
