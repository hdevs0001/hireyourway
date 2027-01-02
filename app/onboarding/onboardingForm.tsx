"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  LoaderCircle,
  LockKeyhole,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const headingFont = Bricolage_Grotesque({ subsets: ["latin"] });
const bodyFont = Inter({ subsets: ["latin"] });

const statuses = [
  "Creating your workspace...",
  "Saving your company details...",
  "Almost ready...",
];

async function submitOnboarding(payload: {
  companyName: string;
  email: string;
  address: string;
}) {
  const response = await fetch("/api/onboarding", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) throw new Error("Onboarding failed");
}

function Background() {
  const reduceMotion = useReducedMotion();
  const blobs = [
    {
      className: "-left-36 top-1/4 size-96 bg-[#5B4BFF]/15",
      x: [0, 45, 0],
      y: [0, -35, 0],
      duration: 18,
      delay: 0,
    },
    {
      className: "-right-32 -top-24 size-96 bg-[#FF7A59]/15",
      x: [0, -40, 0],
      y: [0, 45, 0],
      duration: 20,
      delay: 2,
    },
    {
      className: "bottom-[-12rem] right-1/4 size-[30rem] bg-[#5B4BFF]/10",
      x: [0, 35, 0],
      y: [0, -40, 0],
      duration: 16,
      delay: 1,
    },
  ];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-[#FBF8F3]"
    >
      <div className="absolute inset-0 opacity-40 [background-image:radial-gradient(#D8D0C6_0.7px,transparent_0.7px)] [background-size:24px_24px]" />
      {blobs.map((blob) => (
        <motion.div
          key={blob.className}
          className={`absolute rounded-full blur-3xl ${blob.className}`}
          animate={
            reduceMotion
              ? undefined
              : { x: blob.x, y: blob.y, scale: [1, 1.1, 1] }
          }
          transition={{
            duration: blob.duration,
            delay: blob.delay,
            repeat: Infinity,
            repeatType: "reverse",
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

export default function OnboardingForm({ email }: { email: string }) {
  const reduceMotion = useReducedMotion();
  const [step, setStep] = useState<1 | 2>(1);
  const [details, setDetails] = useState({ companyName: "", address: "" });
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [statusIndex, setStatusIndex] = useState(0);
  const submitting = useRef(false);


  useEffect(() => {
    if (!processing) return;
    const interval = window.setInterval(
      () => setStatusIndex((index) => (index + 1) % statuses.length),
      1500,
    );
    return () => window.clearInterval(interval);
  }, [processing]);

  useEffect(() => {
    if (!success) return;
    // Full load, so no cached "not onboarded" route is reused.
    const timeout = window.setTimeout(
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      () => window.location.assign("/dashboard"),
      1200,
    );
    return () => window.clearTimeout(timeout);
  }, [success]);

  const next = () => {
    if (details.companyName.trim().length >= 2 && !processing) setStep(2);
  };

  const onboard = async () => {
    if (
      submitting.current ||
      details.address.trim().length < 5 ||
      details.companyName.trim().length < 2
    )
      return;
    submitting.current = true;
    setError("");
    setStatusIndex(0);
    setProcessing(true);
    try {
      await submitOnboarding({
        companyName: details.companyName.trim(),
        email: email.trim(),
        address: details.address.trim(),
      });
      setSuccess(true);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setProcessing(false);
      submitting.current = false;
    }
  };

  const handleEnter = (event: KeyboardEvent<HTMLInputElement>) => {
    if (
      event.key !== "Enter" ||
      event.nativeEvent.isComposing ||
      event.keyCode === 229
    )
      return;
    event.preventDefault();
    if (step === 1) next();
    else void onboard();
  };

  const inputClass =
    "h-12 rounded-none border-0 border-b-2 border-[#E8E1D6] bg-transparent px-0 text-xl font-medium text-[#17142B] shadow-none outline-none placeholder:text-[#B8B2BC] focus-visible:border-[#5B4BFF] focus-visible:ring-0 disabled:opacity-50 md:text-xl [@media(max-height:450px)]:h-10";
  const primaryClass =
    "h-12 min-w-36 cursor-pointer rounded-full bg-[#5B4BFF] px-7 text-[15px] font-semibold text-white shadow-[0_6px_16px_rgba(91,75,255,0.25)] transition-all hover:bg-[#4A3BE6] active:scale-95 focus-visible:ring-2 focus-visible:ring-[#5B4BFF] focus-visible:ring-offset-4 disabled:cursor-not-allowed disabled:opacity-50 [@media(max-height:450px)]:h-10";

  return (
    <main
      className={`${bodyFont.className} relative isolate flex h-dvh w-full items-center justify-center overflow-hidden bg-[#FBF8F3] text-[#17142B]`}
    >
      <Background />
      <header className="absolute inset-x-0 top-0 flex items-center justify-between px-6 py-6 sm:px-10 lg:px-16 [@media(max-height:450px)]:py-3">
        <div aria-label="HireYourWay" className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="flex size-9 items-center justify-center rounded-xl bg-[#5B4BFF] text-lg font-bold text-white"
          >
            h<span className="text-[#FF7A59]">.</span>
          </span>
          <span
            className={`${headingFont.className} text-xl font-bold tracking-[-0.06em]`}
          >
            HireYourWay<span className="text-[#5B4BFF]">.</span>
          </span>
        </div>
        <span className="hidden text-xs font-semibold tracking-[0.12em] text-[#6B6880] uppercase sm:block">
          Your hiring journey starts here
        </span>
      </header>

      <section className="flex h-full w-full items-center justify-center px-6 sm:px-10">
        <div className="w-full max-w-xl">
          <AnimatePresence mode="wait">
            {success ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-start gap-4"
                role="status"
              >
                <motion.div
                  initial={{ scale: reduceMotion ? 1 : 0.7 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 250, damping: 18 }}
                  className="flex size-12 items-center justify-center rounded-full bg-[#22B07D]/15 text-[#22B07D]"
                >
                  <Check className="size-6" strokeWidth={2.5} />
                </motion.div>
                <h1
                  className={`${headingFont.className} max-w-lg text-balance text-3xl font-semibold leading-[1.12] tracking-[-0.055em] sm:text-4xl`}
                >
                  You&apos;re all set, welcome to HireYourWay
                </h1>
                <p className="text-base leading-relaxed text-[#6B6880]">
                  Your next chapter starts here.
                </p>
              </motion.div>
            ) : (
              <motion.div
                key={step}
                initial={{ opacity: 0, x: reduceMotion ? 0 : 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: reduceMotion ? 0 : -24 }}
                transition={{ duration: reduceMotion ? 0 : 0.25 }}
              >
                <div
                  className="mb-5 flex items-center gap-3 [@media(max-height:450px)]:mb-2"
                  aria-label={`Step ${step} of 2`}
                >
                  <span className="text-xs font-semibold tracking-[0.12em] text-[#6B6880] uppercase">
                    Step {step} of 2
                  </span>
                  <span
                    aria-hidden="true"
                    className="flex items-center gap-1.5"
                  >
                    <span
                      className={`h-1.5 w-8 rounded-full ${step === 1 ? "bg-[#5B4BFF]" : "bg-[#E8E1D6]"}`}
                    />
                    <span
                      className={`h-1.5 w-8 rounded-full ${step === 2 ? "bg-[#5B4BFF]" : "bg-[#E8E1D6]"}`}
                    />
                  </span>
                </div>

                <div className="flex flex-col gap-2 [@media(max-height:450px)]:gap-1">
                  <div className="mb-1 flex size-10 items-center justify-center rounded-2xl bg-[#ECE9FF] text-[#5B4BFF] [@media(max-height:450px)]:hidden">
                    <Sparkles
                      className="size-5"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                  </div>
                  <h1
                    className={`${headingFont.className} text-balance text-3xl font-semibold leading-[1.12] tracking-[-0.055em] sm:text-4xl`}
                  >
                    {step === 1
                      ? "Let's set up your company"
                      : "Where is your company based?"}
                  </h1>
                  <p className="text-sm leading-relaxed text-[#6B6880] sm:text-base">
                    {step === 1
                      ? "What's your company called?"
                      : "This helps candidates know where you hire from."}
                  </p>
                </div>

                <div className="mt-5 [@media(max-height:450px)]:mt-2">
                  {step === 1 ? (
                    <>
                      <Label htmlFor="companyName" className="sr-only">
                        Company name
                      </Label>
                      <Input
                        id="companyName"
                        autoFocus
                        autoComplete="organization"
                        placeholder="Acme Inc."
                        value={details.companyName}
                        onChange={(event) =>
                          setDetails({
                            ...details,
                            companyName: event.target.value,
                          })
                        }
                        onKeyDown={handleEnter}
                        disabled={processing}
                        className={inputClass}
                      />
                      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-[#6B6880] [@media(max-height:450px)]:mt-1">
                        <span>Signed in as</span>
                        <span className="inline-flex max-w-full items-center gap-2 rounded-full bg-[#ECE9FF] px-3 py-2 text-[#6B6880]">
                          <LockKeyhole
                            className="size-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span className="truncate">{email}</span>
                        </span>
                      </div>
                    </>
                  ) : (
                    <>
                      <Label htmlFor="address" className="sr-only">
                        Company address
                      </Label>
                      <Input
                        id="address"
                        autoFocus
                        autoComplete="street-address"
                        placeholder="Street, city, country"
                        value={details.address}
                        onChange={(event) =>
                          setDetails({
                            ...details,
                            address: event.target.value,
                          })
                        }
                        onKeyDown={handleEnter}
                        disabled={processing}
                        className={inputClass}
                      />
                      <p className="mt-3 text-sm leading-relaxed text-[#6B6880] [@media(max-height:450px)]:mt-1">
                        You can always update this later.
                      </p>
                    </>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3 [@media(max-height:450px)]:mt-2">
                  {step === 2 && (
                    <Button
                      variant="ghost"
                      disabled={processing}
                      onClick={() => {
                        setError("");
                        setStep(1);
                      }}
                      className="h-12 cursor-pointer rounded-full px-4 text-sm font-semibold text-[#6B6880] hover:bg-[#ECE9FF] hover:text-[#17142B] focus-visible:ring-2 focus-visible:ring-[#5B4BFF] disabled:cursor-not-allowed [@media(max-height:450px)]:h-10"
                    >
                      <ArrowLeft data-icon="inline-start" /> Back
                    </Button>
                  )}
                  <div className="relative max-w-full">
                    <Button
                      onClick={step === 1 ? next : () => void onboard()}
                      disabled={
                        processing ||
                        (step === 1
                          ? details.companyName.trim().length < 2
                          : details.address.trim().length < 5)
                      }
                      className={primaryClass}
                    >
                      {processing ? (
                        <>
                          <LoaderCircle
                            data-icon="inline-start"
                            className="motion-safe:animate-spin"
                          />
                          <span aria-live="polite">
                            {statuses[statusIndex]}
                          </span>
                        </>
                      ) : (
                        <>
                          {step === 1 ? "Next" : "Onboard"}
                          <ArrowRight data-icon="inline-end" />
                        </>
                      )}
                    </Button>
                    {processing && (
                      <div
                        aria-hidden="true"
                        className="absolute inset-x-0 -bottom-2 h-1 overflow-hidden rounded-full bg-[#ECE9FF]"
                      >
                        <motion.div
                          className="h-full w-1/3 rounded-full bg-[#5B4BFF]"
                          animate={
                            reduceMotion ? { x: 0 } : { x: ["-100%", "300%"] }
                          }
                          transition={{
                            duration: 1.5,
                            repeat: Infinity,
                            ease: "easeInOut",
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>
                <p
                  role="alert"
                  aria-live="polite"
                  className="mt-2 h-5 text-sm text-[#E5484D]"
                >
                  {error}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
      <footer className="absolute inset-x-0 bottom-0 flex items-center justify-between px-6 pb-6 text-xs text-[#6B6880] sm:px-10 lg:px-16 [@media(max-height:450px)]:hidden">
        <span>Made for better hiring.</span>
        <span className="hidden sm:block">
          A little setup, a lot of possibility.
        </span>
      </footer>
    </main>
  );
}
