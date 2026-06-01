"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { notify } from "@/lib/notify";

import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase/client";

export function LogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();
    if (error) {
      notify.error("No se pudo cerrar sesión", error.message);
      return;
    }
    router.replace("/login");
  }

  return (
    <Button
      type="button"
      variant="ghost"
      className="h-auto w-full justify-start gap-2.5 px-2.5 py-2 text-sm font-medium text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
      onClick={handleLogout}
    >
      <LogOut className="size-4 shrink-0" strokeWidth={2} />
      Cerrar sesión
    </Button>
  );
}

