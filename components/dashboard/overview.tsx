"use client";

import { HireYourWayLoader } from "@/components/ui/hireyourway-loader";
import { useEffect, useState } from "react";
import { Briefcase, FileText, UserCog, Users } from "lucide-react";

import { useAsyncData } from "@/hooks/use-async-data";
import { useSession } from "@/hooks/use-session";
import { getOverview } from "@/lib/api";
import { getGreeting } from "@/lib/format";
import { ApplicationTabs } from "./application-tabs";
import { ErrorState } from "./error-state";
import { PageHeader } from "./page-header";
import { RecentActivity } from "./recent-activity";
import { StatCard } from "./stat-card";
import { StatusBreakdown } from "./status-breakdown";

function OverviewSkeleton() {
  return <HireYourWayLoader message="Loading your overview" className="min-h-[40rem]" />
}

export function Overview() {
  const session = useSession();
  const { data, error, retry } = useAsyncData(
    (signal) => getOverview(signal),
    "overview",
  );
  const [greeting, setGreeting] = useState("Welcome");

  useEffect(() => {
    setGreeting(getGreeting(new Date()));
  }, []);
  const isAdmin = session.role === "ADMIN";

  return (
    <>
      <PageHeader
        title={`${greeting}, ${session.name}`}
        description="Here's what's happening across your hiring pipeline."
      />
      {error && !data ? (
        <ErrorState message={error.message} onRetry={retry} />
      ) : !data ? (
        <OverviewSkeleton />
      ) : (
        <>
          <section
            aria-label="Key numbers"
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            <StatCard
              label="Total jobs"
              icon={Briefcase}
              stat={data.stats.totalJobs}
            />
            <StatCard
              label="Total candidates"
              icon={Users}
              stat={data.stats.totalCandidates}
            />
            <StatCard
              label="Total resumes"
              icon={FileText}
              stat={data.stats.totalResumes}
            />
            {isAdmin && data.stats.activeHrMembers && (
              <StatCard
                label="Active HR members"
                icon={UserCog}
                stat={data.stats.activeHrMembers}
              />
            )}
          </section>
          <div className="grid gap-6 lg:grid-cols-2">
            <StatusBreakdown items={data.statusBreakdown} />
            <RecentActivity items={data.recentActivity} />
          </div>
        </>
      )}
      {/* Outside the branch above: still usable if the overview request fails. */}
      <ApplicationTabs breakdown={data?.statusBreakdown} />
    </>
  );
}
