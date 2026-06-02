import type { LucideIcon } from "lucide-react";

import {
  categoryVisualStyle,
  getCategoryVisual,
} from "@/lib/products/category-visual";
import { cn } from "@/lib/utils";

type CategoryVisualProps = {
  category: string | null | undefined;
  variant?: "tile" | "chip" | "thumb" | "md" | "lg";
  className?: string;
};

const ICON_SIZE: Record<NonNullable<CategoryVisualProps["variant"]>, string> = {
  chip: "size-3",
  thumb: "size-[1.125rem]",
  md: "size-5",
  lg: "size-7",
  tile: "size-5 sm:size-6",
};

const BOX_SIZE: Record<NonNullable<CategoryVisualProps["variant"]>, string> = {
  chip: "size-6 rounded-full",
  thumb: "size-10 rounded-lg",
  md: "size-14 rounded-xl",
  lg: "size-[4.5rem] rounded-2xl",
  tile: "aspect-[4/1] w-full rounded-none",
};

function CategoryIconBox({
  icon: Icon,
  variant,
  className,
  style,
}: {
  icon: LucideIcon;
  variant: NonNullable<CategoryVisualProps["variant"]>;
  className?: string;
  style: React.CSSProperties;
}) {
  if (variant === "tile") {
    return (
      <div
        className={cn(
          "relative flex items-center justify-center overflow-hidden dark:bg-[var(--cv-bg-dark)]",
          BOX_SIZE.tile,
          className,
        )}
        style={style}
      >
        <Icon
          className={cn(ICON_SIZE.tile, "opacity-90 dark:text-[var(--cv-fg-dark)]")}
          style={{ color: "var(--cv-fg)" }}
          strokeWidth={1.75}
        />
      </div>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center ring-1 ring-inset ring-black/5 dark:bg-[var(--cv-bg-dark)] dark:text-[var(--cv-fg-dark)] dark:ring-white/10",
        BOX_SIZE[variant],
        className,
      )}
      style={style}
    >
      <Icon className={ICON_SIZE[variant]} strokeWidth={2} />
    </span>
  );
}

export function CategoryVisual({
  category,
  variant = "tile",
  className,
}: CategoryVisualProps) {
  const visual = getCategoryVisual(category);

  return (
    <CategoryIconBox
      icon={visual.icon}
      variant={variant}
      className={className}
      style={categoryVisualStyle(visual)}
    />
  );
}

export function WeightBadge({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full border border-primary/25 bg-primary/8 font-medium tracking-wide text-primary uppercase",
        compact
          ? "px-1 py-px text-[9px] leading-none"
          : "px-1.5 py-0.5 text-[10px]",
        className,
      )}
    >
      {compact ? "/kg" : "Por kg"}
    </span>
  );
}
