'use client'

import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { useAsyncData } from '@/hooks/use-async-data'
import { useSession } from '@/hooks/use-session'
import { getCompany, updateCompany } from '@/lib/api'
import type { Company } from '@/types/dashboard'
import { ErrorState } from './error-state'
import { PageHeader } from './page-header'

const schema = z.object({
  name: z.string().trim().min(1, 'Company name is required'),
  email: z.string().trim().email('Enter a valid email address'),
  address: z.string().trim().min(1, 'Address is required'),
})

type FormValues = z.infer<typeof schema>

function CompanyForm({ company, canEdit }: { company: Company; canEdit: boolean }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: company,
  })

  useEffect(() => {
    reset(company)
  }, [company, reset])

  async function onSubmit(values: FormValues) {
    try {
      const saved = await updateCompany(values)
      reset(saved)
      toast.success('Company profile saved.')
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not save your changes.',
      )
    }
  }

  const fields = [
    { name: 'name', label: 'Company name', type: 'text' },
    { name: 'email', label: 'Company email', type: 'email' },
    { name: 'address', label: 'Address', type: 'text' },
  ] as const

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5" noValidate>
      {fields.map((field) => {
        const message = errors[field.name]?.message
        const id = `company-${field.name}`
        return (
          <div key={field.name} className="flex flex-col gap-2">
            <Label htmlFor={id}>{field.label}</Label>
            <Input
              id={id}
              type={field.type}
              disabled={!canEdit}
              aria-invalid={!!message}
              aria-describedby={message ? `${id}-error` : undefined}
              {...register(field.name)}
            />
            {message && (
              <p id={`${id}-error`} role="alert" className="text-sm text-[#B5303A]">
                {message}
              </p>
            )}
          </div>
        )
      })}
      {canEdit && (
        <div>
          <Button type="submit" disabled={isSubmitting || !isDirty} className="h-11 px-6">
            {isSubmitting && <Loader2 className="animate-spin" aria-hidden="true" />}
            Save changes
          </Button>
        </div>
      )}
    </form>
  )
}

export function Settings() {
  const session = useSession()
  const { data, error, retry } = useAsyncData(
    (signal) => getCompany(signal),
    'company',
  )

  return (
    <>
      <PageHeader
        title="Settings"
        description="Manage your company profile."
      />
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle className="font-heading text-xl">Company profile</CardTitle>
          <CardDescription>
            {session.role === 'ADMIN'
              ? 'These details appear on job posts and candidate emails.'
              : 'Only admins can edit these details.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && !data ? (
            <ErrorState message={error.message} onRetry={retry} />
          ) : !data ? (
            <div className="flex flex-col gap-5" role="status" aria-busy="true" aria-label="Loading">
              {Array.from({ length: 3 }, (_, index) => (
                <Skeleton key={index} className="h-11 rounded-lg bg-[#F3ECE2]" />
              ))}
            </div>
          ) : (
            <CompanyForm company={data} canEdit={session.role === 'ADMIN'} />
          )}
        </CardContent>
      </Card>
    </>
  )
}
