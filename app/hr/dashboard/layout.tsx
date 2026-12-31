import { ProtectedDashboard } from "@/components/dashboard/protected-dashboard";

export default function HrDashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <ProtectedDashboard area="HR">{children}</ProtectedDashboard>;
}
