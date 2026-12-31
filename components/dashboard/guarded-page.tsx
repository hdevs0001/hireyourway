import { Suspense } from "react";
import { requireDashboardPage } from "@/lib/auth/principal";
import { PageLoading } from "./page-loading";

type Props = { area: "ADMIN" | "HR"; children: React.ReactNode };

async function Guard({ area, children }: Props) {
  await requireDashboardPage(area);
  return children;
}

/** Re-checks access on every navigation, behind the page's own Suspense. */
export function GuardedPage(props: Props) {
  return (
    <Suspense fallback={<PageLoading />}>
      <Guard {...props} />
    </Suspense>
  );
}
