"use client";

import { useEffect, useState } from "react";
import { Circle, Wifi } from "lucide-react";

import { useBusinessSettings } from "@/components/business/business-settings-provider";
import { useUserProfile } from "@/components/auth/user-profile-provider";
import { cn } from "@/lib/utils";

function formatClock(date: Date) {
  return date.toLocaleTimeString("es-CL", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDate(date: Date) {
  return date.toLocaleDateString("es-CL", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

function StatusPill({
  children,
  variant = "default",
}: {
  children: React.ReactNode;
  variant?: "default" | "success" | "primary";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
        variant === "success" &&
          "bg-primary/10 text-primary ring-1 ring-primary/20",
        variant === "primary" &&
          "bg-muted text-muted-foreground ring-1 ring-border",
        variant === "default" && "bg-muted/80 text-muted-foreground",
      )}
    >
      {children}
    </span>
  );
}

export function PosHeader() {
  const { settings } = useBusinessSettings();
  const { roleLabel } = useUserProfile();
  const [now, setNow] = useState<Date | null>(null);
  const [online, setOnline] = useState(true);

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const sync = () => setOnline(navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);

  const branchLabel =
    settings.address?.trim() ||
    settings.businessTagline?.trim() ||
    "Sucursal Centro";

  return (
    <header className="grid shrink-0 grid-cols-[1fr_auto] items-center gap-3 border-b bg-background px-4 py-2.5 sm:px-5">
      <div className="min-w-0">
        <p className="truncate text-sm font-bold tracking-tight">
          {settings.businessName || "Mi negocio"}
        </p>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <StatusPill variant="primary">Caja #1</StatusPill>
          <StatusPill>{branchLabel}</StatusPill>
          <StatusPill variant="success">
            <Circle className="size-1.5 fill-current" />
            Abierta
          </StatusPill>
        </div>
      </div>

      <div className="flex flex-col items-end gap-1.5">
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          <StatusPill>{roleLabel}</StatusPill>
          <StatusPill variant={online ? "success" : "default"}>
            <Wifi className="size-3" strokeWidth={2} />
            {online ? "Online" : "Sin conexión"}
          </StatusPill>
        </div>
        <p className="text-xs tabular-nums text-muted-foreground">
          {now ? (
            <>
              <span className="capitalize">{formatDate(now)}</span>
              <span className="mx-1 opacity-40">·</span>
              {formatClock(now)}
            </>
          ) : (
            "—"
          )}
        </p>
      </div>
    </header>
  );
}
