import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { getInitials } from '@/lib/format'

export function PersonCell({ name, email }: { name: string; email: string }) {
  return (
    <div className="flex min-w-0 items-center gap-3 text-left">
      <Avatar className="size-10 shrink-0">
        <AvatarFallback className="bg-[#ECE9FF] text-sm font-semibold text-[#4A3BE6]">
          {getInitials(name)}
        </AvatarFallback>
      </Avatar>
      <div className="flex min-w-0 flex-col">
        <span className="truncate font-semibold text-[#17142B]">{name}</span>
        <span className="truncate text-sm text-[#6B6880]">{email}</span>
      </div>
    </div>
  )
}
