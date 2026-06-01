"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { notify } from "@/lib/notify";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fetchCurrentUserProfile } from "@/lib/auth/profile";
import {
  canAccessRoute,
  getDefaultRouteForRole,
} from "@/lib/auth/roles";
import { supabase } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

function FieldLabel({
  htmlFor,
  children,
}: {
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="text-sm font-medium text-foreground/90"
    >
      {children}
    </label>
  );
}

function FieldShell({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative flex items-center rounded-xl border border-input bg-background shadow-xs transition-[border-color,box-shadow] focus-within:border-ring focus-within:ring-4 focus-within:ring-ring/15 dark:bg-input/20",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "");
    const password = String(form.get("password") ?? "");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      notify.error("No se pudo iniciar sesión", error.message);
      setLoading(false);
      return;
    }

    const profile = await fetchCurrentUserProfile();
    const defaultRoute = profile
      ? getDefaultRouteForRole(profile.role)
      : "/dashboard";

    const nextParam = searchParams.get("next");
    const destination =
      nextParam && profile && canAccessRoute(profile.role, nextParam)
        ? nextParam
        : defaultRoute;

    router.replace(destination);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <FieldLabel htmlFor="email">Correo electrónico</FieldLabel>
        <FieldShell>
          <Mail
            className="pointer-events-none absolute left-3.5 size-[1.125rem] text-muted-foreground"
            strokeWidth={1.75}
          />
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="nombre@minimarket.cl"
            required
            autoComplete="email"
            autoFocus
            disabled={loading}
            className="h-12 border-0 bg-transparent pl-11 pr-4 text-base shadow-none focus-visible:ring-0 md:text-base"
          />
        </FieldShell>
      </div>

      <div className="space-y-2">
        <FieldLabel htmlFor="password">Contraseña</FieldLabel>
        <FieldShell>
          <Lock
            className="pointer-events-none absolute left-3.5 size-[1.125rem] text-muted-foreground"
            strokeWidth={1.75}
          />
          <Input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            placeholder="Tu contraseña"
            required
            autoComplete="current-password"
            disabled={loading}
            className="h-12 border-0 bg-transparent pl-11 pr-12 text-base shadow-none focus-visible:ring-0 md:text-base"
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            className="absolute right-2 inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
            tabIndex={-1}
          >
            {showPassword ? (
              <EyeOff className="size-[1.125rem]" strokeWidth={1.75} />
            ) : (
              <Eye className="size-[1.125rem]" strokeWidth={1.75} />
            )}
          </button>
        </FieldShell>
      </div>

      <Button
        type="submit"
        className="group h-12 w-full rounded-xl text-base font-semibold shadow-md shadow-primary/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/30 active:translate-y-0 active:shadow-md disabled:hover:translate-y-0 disabled:hover:shadow-md"
        disabled={loading}
      >
        {loading ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Entrando…
          </>
        ) : (
          "Iniciar sesión"
        )}
      </Button>
    </form>
  );
}
