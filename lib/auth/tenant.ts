import { supabase } from "@/lib/supabase/client";

export async function getCurrentTenantId(): Promise<string | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile, error } = await supabase
    .from("users_profiles")
    .select("tenant_id")
    .eq("id", user.id)
    .single();

  if (error || !profile?.tenant_id) return null;
  return profile.tenant_id;
}
