// app/onboarding/page.tsx  (server component)
import { redirect } from "next/navigation";
import { auth } from "../../DashAuth/auth";
import { prisma } from "@/lib/prisma"; // adjust to your prisma client path
import OnboardingForm from "./onboardingForm";

export default async function OnboardingPage() {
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
