import { cn } from "@/lib/utils";

// The one HireYourWay logo. It scales with font-size (default 1.4rem, as on login).
// No hooks, so it works in server components and Suspense fallbacks.

export function LogoMark({ className }: { className?: string }) {
  return (
    <span className={cn("logo-mark", className)} aria-hidden="true">
      <span />
      <span />
      <span />
      <span />
    </span>
  );
}

export function HireYourWayLogo({
  symbolOnly = false,
  className,
}: {
  symbolOnly?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("brand-logo", className)}>
      <LogoMark />
      {!symbolOnly && (
        <span>
          HireYourWay<span className="logo-dot">.</span>
        </span>
      )}
    </span>
  );
}
