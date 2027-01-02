"use client";

import { useRouter } from "next/navigation";

export function GoBackButton({ className }: { className?: string }) {
  const router = useRouter();

  function goBack() {
    // Navigation API: true only if there is a same-origin entry to return to.
    const nav = (window as Window & { navigation?: { canGoBack: boolean } }).navigation;
    const canGoBack = nav
      ? nav.canGoBack
      : window.history.length > 1 &&
        document.referrer.startsWith(window.location.origin + "/");

    if (canGoBack) router.back();
    else router.push("/");
  }

  return (
    <button type="button" onClick={goBack} className={className}>
      <span aria-hidden="true">←</span> Go Back
    </button>
  );
}
