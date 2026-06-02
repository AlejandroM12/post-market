"use client";

import Image from "next/image";
import { useState } from "react";

import { ProductScreenshot } from "@/components/marketing/product-screenshots";
import type { BrandScreenshotId } from "@/lib/brand/config";
import { cn } from "@/lib/utils";

type BrowserMockupProps = {
  title: string;
  subtitle?: string;
  screenshotId?: BrandScreenshotId;
  imageSrc?: string;
  imageAlt?: string;
  className?: string;
  size?: "hero" | "showcase";
  align?: "left" | "right" | "center";
};

export function BrowserMockup({
  title,
  subtitle,
  screenshotId,
  imageSrc,
  imageAlt,
  className,
  size = "showcase",
  align = "center",
}: BrowserMockupProps) {
  const isHero = size === "hero";
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = Boolean(imageSrc) && !imageFailed;

  return (
    <figure
      className={cn(
        "group relative mx-auto w-full",
        isHero ? "max-w-xl" : "max-w-4xl",
        align === "left" && "lg:mr-0 lg:ml-0",
        align === "right" && "lg:ml-auto lg:mr-0",
        className,
      )}
    >
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute -inset-4 rounded-[2rem] bg-primary/20 opacity-60 blur-3xl transition-opacity duration-500 group-hover:opacity-80",
          isHero ? "-inset-6" : "-inset-8 sm:-inset-10",
        )}
      />
      <div
        className={cn(
          "relative overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xl shadow-black/25 ring-1 ring-white/10",
          !isHero && "lg:[transform:perspective(1200px)_rotateY(-2deg)_rotateX(1deg)]",
          align === "right" && !isHero && "lg:[transform:perspective(1200px)_rotateY(2deg)_rotateX(1deg)]",
        )}
      >
        <div className="flex items-center gap-2 border-b border-border/60 bg-muted/50 px-4 py-3">
          <div className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-red-500/80" />
            <span className="size-2.5 rounded-full bg-amber-500/80" />
            <span className="size-2.5 rounded-full bg-emerald-500/80" />
          </div>
          <div className="mx-auto truncate rounded-md bg-background/90 px-4 py-1 text-[11px] text-muted-foreground">
            mercatto.app
          </div>
        </div>

        <div className="relative bg-background">
          {showImage ? (
            <Image
              src={imageSrc!}
              alt={imageAlt ?? title}
              width={1400}
              height={880}
              className="h-auto w-full"
              priority={isHero}
              onError={() => setImageFailed(true)}
            />
          ) : screenshotId ? (
            <ProductScreenshot
              id={screenshotId}
              frameless
              className="rounded-none border-0 shadow-none ring-0"
            />
          ) : null}
        </div>
      </div>

      {(title || subtitle) && (
        <figcaption className="sr-only">
          {title}
          {subtitle ? ` — ${subtitle}` : ""}
        </figcaption>
      )}
    </figure>
  );
}
