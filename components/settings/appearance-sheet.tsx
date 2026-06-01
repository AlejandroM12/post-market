"use client";

import { Palette } from "lucide-react";
import { useState } from "react";

import { AppearanceSettings } from "@/components/settings/appearance-settings";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

type AppearanceTriggerProps = {
  variant?: "floating" | "sidebar";
  className?: string;
};

export function AppearanceTrigger({
  variant = "sidebar",
  className,
}: AppearanceTriggerProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant={variant === "floating" ? "default" : "ghost"}
        className={cn(
          variant === "floating" &&
            "fixed bottom-6 right-6 z-50 h-11 gap-2 rounded-full px-4 shadow-lg ring-1 ring-border/60",
          variant === "sidebar" &&
            "h-auto w-full justify-start gap-2.5 px-2.5 py-2 text-sm font-medium text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
          className,
        )}
        onClick={() => setOpen(true)}
      >
        <Palette className="size-4 shrink-0" strokeWidth={2} />
        {variant === "sidebar" ? "Apariencia" : "Apariencia"}
      </Button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="w-full sm:max-w-md">
          <SheetHeader className="border-b pb-4">
            <SheetTitle className="text-xl">Apariencia</SheetTitle>
            <SheetDescription className="text-base">
              Modo claro/oscuro y color de acento. Fondos siempre neutros.
            </SheetDescription>
          </SheetHeader>
          <div className="overflow-y-auto px-4 py-6">
            <AppearanceSettings />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
