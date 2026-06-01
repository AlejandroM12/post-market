"use client";

import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
  XIcon,
} from "lucide-react";
import { Toaster as Sonner, type ToasterProps } from "sonner";

import { useTheme } from "@/components/theme/theme-provider";

const Toaster = ({ ...props }: ToasterProps) => {
  const { isDark } = useTheme();

  return (
    <Sonner
      theme={isDark ? "dark" : "light"}
      className="toaster group"
      position="top-center"
      expand={false}
      richColors={false}
      closeButton
      gap={10}
      offset={20}
      visibleToasts={4}
      toastOptions={{
        unstyled: false,
        classNames: {
          toast:
            "group-[.toaster]:!bg-popover group-[.toaster]:!text-popover-foreground group-[.toaster]:!border group-[.toaster]:!border-border group-[.toaster]:!shadow-xl group-[.toaster]:!rounded-xl group-[.toaster]:!px-4 group-[.toaster]:!py-3.5 group-[.toaster]:!gap-3 group-[.toaster]:!items-start group-[.toaster]:!transition-all group-[.toaster]:!duration-300",
          title:
            "group-[.toast]:!text-sm group-[.toast]:!font-semibold group-[.toast]:!leading-snug",
          description:
            "group-[.toast]:!text-sm group-[.toast]:!text-muted-foreground group-[.toast]:!leading-snug",
          content: "group-[.toast]:!gap-1",
          icon: "group-[.toast]:!mt-0.5 group-[.toast]:!size-5 group-[.toast]:!shrink-0",
          closeButton:
            "group-[.toast]:!absolute group-[.toast]:!right-2 group-[.toast]:!top-2 group-[.toast]:!left-auto group-[.toast]:!translate-x-0 group-[.toast]:!translate-y-0 group-[.toast]:!border-border group-[.toast]:!bg-background/80 group-[.toast]:!text-muted-foreground hover:group-[.toast]:!text-foreground",
          success:
            "group-[.toaster]:!border-primary/30 group-[.toaster]:!bg-primary/5 group-[.toaster]:![&_[data-icon]]:text-primary",
          error:
            "group-[.toaster]:!border-destructive/30 group-[.toaster]:!bg-destructive/5 group-[.toaster]:![&_[data-icon]]:text-destructive",
          warning:
            "group-[.toaster]:!border-amber-500/30 group-[.toaster]:!bg-amber-500/5 group-[.toaster]:![&_[data-icon]]:text-amber-600 dark:group-[.toaster]:![&_[data-icon]]:text-amber-400",
          info: "group-[.toaster]:!border-border group-[.toaster]:!bg-muted/50 group-[.toaster]:![&_[data-icon]]:text-muted-foreground",
          loading:
            "group-[.toaster]:!border-border group-[.toaster]:![&_[data-icon]]:text-muted-foreground",
          actionButton:
            "group-[.toast]:!bg-primary group-[.toast]:!text-primary-foreground group-[.toast]:!rounded-lg group-[.toast]:!text-xs group-[.toast]:!font-medium",
        },
      }}
      icons={{
        success: <CircleCheckIcon className="size-5" strokeWidth={2} />,
        info: <InfoIcon className="size-5" strokeWidth={2} />,
        warning: <TriangleAlertIcon className="size-5" strokeWidth={2} />,
        error: <OctagonXIcon className="size-5" strokeWidth={2} />,
        loading: <Loader2Icon className="size-5 animate-spin" strokeWidth={2} />,
        close: <XIcon className="size-3.5" strokeWidth={2} />,
      }}
      {...props}
    />
  );
};

export { Toaster };
