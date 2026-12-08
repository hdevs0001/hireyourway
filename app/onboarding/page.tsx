// app/onboarding/page.tsx  (server component)
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "../../DashAuth/auth";
import { prisma } from "@/lib/prisma"; // adjust to your prisma client path
import OnboardingForm from "./onboardingForm";

// Session + DB reads are request-time data, so they live in a child component
// inside <Suspense>. That lets the page shell prerender instead of blocking.
async function OnboardingContent() {
  // 1. Not logged in -> landing/login page
  const session = await auth();
  const email = session?.user?.email?.trim().toLowerCase();
  if (!email) redirect("/login");

  // 2. Company already registered -> dashboard, otherwise show the form
  const user = await prisma.user.findUnique({
    where: { email },
    select: { companyId: true },
  });
  if (user?.companyId) redirect("/dashboard");

  return <OnboardingForm email={email} />;
}

export default function OnboardingPage() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <OnboardingContent />
    </Suspense>
  );
}
