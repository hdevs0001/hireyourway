// app/onboarding/page.tsx  (server component)
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getDashboardPrincipal } from "@/lib/auth/principal";
import OnboardingForm from "./onboardingForm";

// Session + DB reads are request-time data, so they live in a child component
// inside <Suspense>. That lets the page shell prerender instead of blocking.
async function OnboardingContent() {
  // 1. Not logged in -> landing/login page
  const principal = await getDashboardPrincipal();
  if (!principal) redirect("/login");
  if (principal.role === "HR") redirect("/hr/dashboard");

  // 2. Company already registered -> dashboard, otherwise show the form
  if (principal.companyId) redirect("/dashboard");

  return <OnboardingForm email={principal.email} />;
}

export default function OnboardingPage() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <OnboardingContent />
    </Suspense>
  );
}
