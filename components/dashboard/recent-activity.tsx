import {
  Activity,
  RefreshCw,
  UserCog,
  UserPlus,
  type LucideIcon,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatRelative } from "@/lib/format";
import type { ActivityEvent, ActivityType } from "@/types/dashboard";
import { EmptyState } from "./empty-state";

const ACTIVITY_ICONS: Record<ActivityType, LucideIcon> = {
  CANDIDATE_ADDED: UserPlus,
  HR_ACCOUNT_CREATED: UserCog,
  STATUS_CHANGED: RefreshCw,
};

export function RecentActivity({ items }: { items: ActivityEvent[] }) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="font-heading text-xl">Recent activity</CardTitle>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <EmptyState
            icon={Activity}
            title="Nothing yet"
            description="Activity from your team will show up here."
          />
        ) : (
          <ul className="flex flex-col gap-4">
            {items.map((event) => {
              const Icon = ACTIVITY_ICONS[event.type];
              return (
                <li key={event.id} className="flex items-start gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#ECE9FF] text-[#5B4BFF]">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <div className="flex min-w-0 flex-col">
                    <p className="text-sm text-pretty text-[#17142B]">
                      {event.message}
                    </p>
                    <span className="text-xs text-[#6B6880]">
                      {formatRelative(event.createdAt, new Date())}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
