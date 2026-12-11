"use client";

import { MotionConfig } from "motion/react";

import { MobileTopBar } from "./mobile-top-bar";
import { Sidebar } from "./sidebar";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-dvh flex-col bg-[#FBF8F3] md:flex-row">
        <MobileTopBar />
        <Sidebar />
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 md:px-8 md:py-8">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </div>
    </MotionConfig>
  );
}
