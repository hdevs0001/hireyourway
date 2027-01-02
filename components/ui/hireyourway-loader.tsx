import { cn } from "@/lib/utils";

// CSS-only and free of hooks, so it works in server components and Suspense
// fallbacks, and animates before any JavaScript has loaded.

/** Compact indicator for buttons and inputs. Takes the surrounding text colour. */
export function BrandDots({
  className,
  label,
  ...props
}: React.ComponentProps<"span"> & { label?: string }) {
  return (
    <span
      {...props}
      className={cn("hyw-dots", className)}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <i />
      <i />
      <i />
    </span>
  );
}

export function HireYourWayLoader({
  message = "Preparing your workspace",
  variant = "section",
  className,
}: {
  message?: string;
  variant?: "page" | "section";
  className?: string;
}) {
  return (
    <div
      className={cn("hyw-loader", `hyw-loader-${variant}`, className)}
      role="status"
      aria-live="polite"
    >
      <span className="hyw-mark" aria-hidden="true">
        <span>
          h<b>.</b>
        </span>
      </span>
      <span className="hyw-name font-heading">HireYourWay</span>
      {/* The hiring journey: three connected stages, not a percentage. */}
      <span className="hyw-journey" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span className="hyw-message">{message}</span>
    </div>
  );
}
