import { cn } from "@/lib/utils";
import { BRAND } from "@/lib/brand/config";

type BrandLogoProps = {
  size?: "sm" | "md" | "lg";
  className?: string;
  variant?: "on-primary" | "default";
  showWordmark?: boolean;
};

const sizeMap = {
  sm: "size-9 rounded-xl",
  md: "size-11 rounded-2xl",
  lg: "size-14 rounded-2xl",
};

const iconInset = {
  sm: "inset-[20%]",
  md: "inset-[18%]",
  lg: "inset-[18%]",
};

export function BrandLogo({
  size = "md",
  className,
  variant = "default",
  showWordmark = false,
}: BrandLogoProps) {
  const mark = (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center shadow-sm",
        sizeMap[size],
        variant === "on-primary"
          ? "bg-primary-foreground text-primary ring-1 ring-primary-foreground/30"
          : "bg-primary text-primary-foreground ring-1 ring-primary/20",
        className,
      )}
      aria-hidden={!showWordmark}
    >
      <svg
        viewBox="0 0 40 40"
        className={cn("absolute", iconInset[size])}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M8 28V12l6 10 4-10 4 10 6-10v16"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M6 30h28"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.45"
        />
      </svg>
      {!showWordmark ? <span className="sr-only">{BRAND.name}</span> : null}
    </div>
  );

  if (!showWordmark) return mark;

  return (
    <div className="flex items-center gap-2.5">
      {mark}
      <BrandWordmark variant={variant === "on-primary" ? "on-primary" : "default"} />
    </div>
  );
}

export function BrandWordmark({
  subtitle,
  className,
  onPrimary = false,
  variant = onPrimary ? "on-primary" : "default",
}: {
  subtitle?: string;
  className?: string;
  onPrimary?: boolean;
  variant?: "default" | "on-primary" | "muted";
}) {
  return (
    <div className={className}>
      <p
        className={cn(
          "font-bold tracking-tight",
          variant === "on-primary" && "text-primary-foreground",
          variant === "default" && "text-foreground",
          variant === "muted" && "text-foreground/90",
        )}
      >
        {BRAND.name}
      </p>
      {subtitle ? (
        <p
          className={cn(
            "text-sm",
            variant === "on-primary"
              ? "text-primary-foreground/70"
              : "text-muted-foreground",
          )}
        >
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}

export function BrandDomain({ className }: { className?: string }) {
  return (
    <span className={cn("font-mono text-sm text-muted-foreground", className)}>
      {BRAND.domain}
    </span>
  );
}
