'use client'

import { BrandDots } from "@/components/ui/hireyourway-loader";
import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Plus } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createHrMember } from '@/lib/api'
import type { HrMember } from '@/types/dashboard'

const schema = z.object({
  name: z.string().trim().min(2, 'Enter the full name'),
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(8, 'Use at least 8 characters'),
})

type FormValues = z.infer<typeof schema>

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} role="alert" className="text-sm text-[#B5303A]">
      {message}
    </p>
  )
}

export function AddHrDialog({
  onCreated,
}: {
  onCreated: (member: HrMember) => void
}) {
  const [open, setOpen] = useState(false)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  async function onSubmit(values: FormValues) {
    try {
      const member = await createHrMember(values)
      toast.success(`${member.name} was added to your HR team.`)
      onCreated(member)
      reset()
      setOpen(false)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not create the account.',
      )
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) reset()
      }}
    >
      <DialogTrigger render={<Button className="h-11 px-5" />}>
        <Plus aria-hidden="true" />
        Add HR member
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-heading text-xl">
            Add HR member
          </DialogTitle>
          <DialogDescription>
            They will be able to manage candidates and resumes.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
          noValidate
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="hr-name">Full name</Label>
            <Input
              id="hr-name"
              autoComplete="name"
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? 'hr-name-error' : undefined}
              {...register('name')}
            />
            <FieldError id="hr-name-error" message={errors.name?.message} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="hr-email">Work email</Label>
            <Input
              id="hr-email"
              type="email"
              autoComplete="off"
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? 'hr-email-error' : undefined}
              {...register('email')}
            />
            <FieldError id="hr-email-error" message={errors.email?.message} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="hr-password">Temporary password</Label>
            <Input
              id="hr-password"
              type="password"
              autoComplete="new-password"
              aria-invalid={!!errors.password}
              aria-describedby={
                errors.password ? 'hr-password-error' : undefined
              }
              {...register('password')}
            />
            <FieldError
              id="hr-password-error"
              message={errors.password?.message}
            />
          </div>
          <Button type="submit" disabled={isSubmitting} className="h-11">
            {isSubmitting && (
              <BrandDots />
            )}
            Create account
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
