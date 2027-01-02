import { HireYourWayLoader } from "@/components/ui/hireyourway-loader";
import { Suspense } from "react";
import { requireDashboardPage } from "@/lib/auth/principal";
import { DashboardShell } from "./dashboard-shell";
import { SessionProvider } from "./session-provider";

async function Gate({
  area,
  children,
}: {
  area: "ADMIN" | "HR";
  children: React.ReactNode;
}) {
  const { name, email, role } = await requireDashboardPage(area);
  return (
    <SessionProvider user={{ name, email, role }}>
      <DashboardShell>{children}</DashboardShell>
    </SessionProvider>
  );
}

/** Nothing of the dashboard renders until the server has checked the user. */
export function ProtectedDashboard(props: {
  area: "ADMIN" | "HR";
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<HireYourWayLoader variant="page" message="Loading your dashboard" />}>
      <Gate {...props} />
    </Suspense>
  );
}
