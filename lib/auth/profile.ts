import { supabase } from "@/lib/supabase/client";

import { isUserRole, type UserRole } from "./roles";

export type UserProfile = {
  id: string;
  tenantId: string;
  role: UserRole;
};

export async function fetchCurrentUserProfile(): Promise<UserProfile | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [{ data: profile, error: profileError }, { data: rpcRole }] =
    await Promise.all([
      supabase
        .from("users_profiles")
        .select("id, tenant_id, role")
        .eq("id", user.id)
        .single(),
      supabase.rpc("current_user_role"),
    ]);

  if (profileError || !profile?.tenant_id) return null;

  const roleFromRpc = typeof rpcRole === "string" ? rpcRole : null;
  const roleFromRow = typeof profile.role === "string" ? profile.role : null;
  const role: UserRole = isUserRole(roleFromRpc)
    ? roleFromRpc
    : isUserRole(roleFromRow)
      ? roleFromRow
      : "cashier";

  return {
    id: profile.id,
    tenantId: profile.tenant_id,
    role,
  };
}
