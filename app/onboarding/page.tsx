// app/onboarding/page.tsx  (server component)
import { HireYourWayLoader } from "@/components/ui/hireyourway-loader";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { homeFor } from "@/lib/auth/policy";
import {
  getAuthDestination,
  getDashboardPrincipal,
} from "@/lib/auth/principal";
import OnboardingForm from "./onboardingForm";

// Session + DB reads are request-time data, so they live in a child component
// inside <Suspense>. That lets the page shell prerender instead of blocking.
async function OnboardingContent() {
  // Only a signed-in owner without a company sees the form.
  const principal = await getDashboardPrincipal();
  if (!principal) redirect(await getAuthDestination());
  if (homeFor(principal) !== "/onboarding") redirect(homeFor(principal));

  return <OnboardingForm email={principal.email} />;
}

export default function OnboardingPage() {
  return (
    <Suspense fallback={<HireYourWayLoader variant="page" message="Verifying your account" />}>
      <OnboardingContent />
    </Suspense>
  );
}
