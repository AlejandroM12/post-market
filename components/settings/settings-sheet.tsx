"use client";

import { Settings } from "lucide-react";
import { useState } from "react";

import { BusinessSettingsPanel } from "@/components/settings/business-settings";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

export function SettingsSheet() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        className="h-auto w-full justify-start gap-2.5 px-2.5 py-2 text-sm font-medium text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        onClick={() => setOpen(true)}
      >
        <Settings className="size-4 shrink-0" strokeWidth={2} />
        Configuración del negocio
      </Button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="w-full sm:max-w-lg">
          <SheetHeader className="border-b pb-4">
            <SheetTitle className="text-xl">Negocio</SheetTitle>
            <SheetDescription className="text-base">
              Datos que aparecen en el ticket de venta.
            </SheetDescription>
          </SheetHeader>
          <div className="overflow-y-auto px-4 py-6">
            <BusinessSettingsPanel />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
