"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { supabase } from "@/lib/supabase/client";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function check() {
      const { data } = await supabase.auth.getSession();
      const hasSession = Boolean(data.session);

      if (cancelled) return;

      if (!hasSession) {
        const next = encodeURIComponent(pathname || "/dashboard");
        router.replace(`/login?next=${next}`);
        return;
      }

      setReady(true);
    }

    check();
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      // Refresco de token al enfocar la ventana: no revalidar ni desmontar la app.
      if (event === "TOKEN_REFRESHED") return;
      check();
    });

    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, [pathname, router]);

  if (!ready) return null;

  return children;
}

