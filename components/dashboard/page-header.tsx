import { cn } from '@/lib/utils'

interface PageHeaderProps {
  title: string
  description?: string
  children?: React.ReactNode
  className?: string
}

export function PageHeader({
  title,
  description,
  children,
  className,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between',
        className,
      )}
    >
      <div className="flex flex-col gap-1.5">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-balance text-[#17142B] md:text-4xl">
          {title}
        </h1>
        {description && (
          <p className="max-w-xl text-pretty text-[#6B6880]">{description}</p>
        )}
      </div>
      {children}
    </div>
  )
}
