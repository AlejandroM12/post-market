"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

import { useUserProfile } from "@/components/auth/user-profile-provider";

function isPosRoute(pathname: string) {
  return pathname === "/pos" || pathname.startsWith("/pos/");
}

export function RoleGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { loading, profile, canAccessRoute, defaultRoute } = useUserProfile();
  const isInitialProfileLoad = loading && profile === null;

  useEffect(() => {
    if (loading) return;
    if (!canAccessRoute(pathname)) {
      router.replace(defaultRoute);
    }
  }, [loading, pathname, canAccessRoute, defaultRoute, router]);

  // Solo bloqueamos la primera carga del perfil. En /pos nunca bloqueamos.
  if (isInitialProfileLoad && !isPosRoute(pathname)) {
    return (
      <div className="flex flex-1 items-center justify-center text-sm text-muted-foreground">
        Cargando…
      </div>
    );
  }

  if (!loading && !canAccessRoute(pathname)) {
    return null;
  }

  return children;
}
