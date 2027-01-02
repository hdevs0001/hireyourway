import { HireYourWayLoader } from "@/components/ui/hireyourway-loader";
import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthLayout } from "@/components/auth/auth-layout";
import { VerifyForm } from "./verify-form";

export const metadata: Metadata = {
  title: "Confirm your email | HireYourWay",
  // Keep the token out of Referer headers.
  referrer: "no-referrer",
};

async function Content({
  searchParams,
}: Pick<PageProps<"/verify-email">, "searchParams">) {
  const { token } = await searchParams;
  return <VerifyForm token={typeof token === "string" ? token : ""} />;
}

export default function VerifyEmailPage({
  searchParams,
}: PageProps<"/verify-email">) {
  return (
    <AuthLayout>
      <Suspense fallback={<HireYourWayLoader message="Verifying your account" />}>
        <Content searchParams={searchParams} />
      </Suspense>
    </AuthLayout>
  );
}
