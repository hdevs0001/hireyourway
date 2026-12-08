"use server";

import { auth, signIn, signOut } from "./auth";

// Only allow same-site relative paths, so a client can't turn this action into
// an open redirect (e.g. "https://evil.com" or "//evil.com").
function safeRedirect(path: string | undefined, fallback: string) {
  return path && path.startsWith("/") && !path.startsWith("//")
    ? path
    : fallback;
}

// Default is /onboarding: that page sends users who already have a company on
// to /dashboard, and shows the company form to everyone else.
export async function dashboardSignIn(redirectTo: string = "/onboarding") {
  // If an old session still exists, Auth.js treats the new Google login as
  // "already signed in" and LINKS the new Google account to the old user.
  // Clear it first so every sign-in starts clean.
  const existing = await auth();
  if (existing) {
    await signOut({ redirect: false });
  }

  await signIn("google", {
    redirectTo: safeRedirect(redirectTo, "/onboarding"),
  });
}

export async function dashboardSignOut() {
  await signOut({
    redirectTo: "/",
  });
}