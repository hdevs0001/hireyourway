import type { Metadata } from "next";
import Link from "next/link";
import { GoBackButton } from "./_components/GoBackButton";

export const metadata: Metadata = {
  title: "Page not found | HireYourWay",
  robots: { index: false, follow: false },
};

// Placeholder colour: point --brand at the HireYourWay primary token.
const button =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-5 font-semibold transition " +
  "hover:-translate-y-0.5 active:translate-y-0 motion-reduce:transform-none motion-reduce:transition-none " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand,#4338ca)]";

const motion = `
@media (prefers-reduced-motion: no-preference) {
  .nf-digit { animation: nf-in .6s ease-out both; }
  .nf-resume { animation: nf-float 5s ease-in-out infinite; }
}
@keyframes nf-in { from { opacity: 0; transform: translateY(16px); } }
@keyframes nf-float {
  0%, 100% { transform: translateY(0) rotate(7deg); }
  50% { transform: translateY(-10px) rotate(3deg); }
}`;

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center overflow-hidden bg-slate-50 px-6 py-12 text-slate-900">
      <style>{motion}</style>
      <div className="grid w-full max-w-5xl items-center gap-12 lg:grid-cols-2">
        {/* 404, where the 0 is an empty job slot and the resume has slipped out */}
        <div
          role="img"
          aria-label="404: a resume drifting out of an empty HireYourWay job listing"
          className="flex items-center justify-center gap-3 text-8xl font-black text-[var(--brand,#4338ca)] sm:text-9xl"
        >
          <span className="nf-digit">4</span>
          <div className="relative h-36 w-24 rounded-2xl border-4 border-dashed border-current sm:h-44 sm:w-32">
            <div className="nf-resume absolute inset-2 rotate-[7deg] rounded-lg bg-white p-3 shadow-xl">
              <div className="size-7 rounded-full bg-current opacity-80" />
              <div className="mt-3 h-1.5 rounded bg-slate-300" />
              <div className="mt-2 h-1.5 w-3/4 rounded bg-slate-200" />
              <div className="mt-2 h-1.5 w-5/6 rounded bg-slate-200" />
              <p className="mt-3 text-[9px] font-bold tracking-normal sm:mt-6">HireYourWay</p>
            </div>
          </div>
          <span className="nf-digit">4</span>
        </div>

        <div className="text-center lg:text-left">
          <h1 className="text-balance text-3xl font-bold sm:text-4xl">
            Oops! This page missed the hiring process.
          </h1>
          <p className="mt-4 text-lg text-slate-600">
            The page you&apos;re looking for doesn&apos;t exist, may have been moved, or the link
            might be incorrect. Let&apos;s get you back on track.
          </p>
          <p className="mt-3 text-slate-600">
            Don&apos;t worry, your hiring journey can continue from here.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <Link href="/" className={`${button} bg-[var(--brand,#4338ca)] text-white`}>
              <span aria-hidden="true">⌂</span> Back to Home
            </Link>
            <Link href="/dashboard" prefetch={false} className={`${button} border border-slate-300 bg-white`}>
              <span aria-hidden="true">▦</span> Go to Dashboard
            </Link>
            <GoBackButton className={`${button} text-slate-700 hover:bg-slate-200`} />
          </div>
        </div>
      </div>
    </main>
  );
}
