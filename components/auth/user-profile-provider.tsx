"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  fetchCurrentUserProfile,
  type UserProfile,
} from "@/lib/auth/profile";
import {
  canAccessRoute,
  getDefaultRouteForRole,
  isSupervisor,
  ROLE_LABELS,
  type UserRole,
} from "@/lib/auth/roles";
import { supabase } from "@/lib/supabase/client";

type UserProfileContextValue = {
  profile: UserProfile | null;
  role: UserRole;
  loading: boolean;
  isSupervisor: boolean;
  roleLabel: string;
  defaultRoute: string;
  canAccessRoute: (pathname: string) => boolean;
  reload: () => Promise<void>;
};

const UserProfileContext = createContext<UserProfileContextValue | null>(null);

export function UserProfileProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const hasLoadedProfileRef = useRef(false);

  const load = useCallback(async (options?: { silent?: boolean }) => {
    const silent = options?.silent ?? hasLoadedProfileRef.current;
    if (!silent) {
      setLoading(true);
    }
    const data = await fetchCurrentUserProfile();
    setProfile(data);
    if (data) {
      hasLoadedProfileRef.current = true;
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();

    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        hasLoadedProfileRef.current = false;
        setProfile(null);
        setLoading(false);
        return;
      }
      // Al volver a la pestaña Supabase refresca el token → recarga silenciosa.
      if (
        event === "SIGNED_IN" ||
        event === "USER_UPDATED" ||
        event === "TOKEN_REFRESHED"
      ) {
        void load({ silent: true });
      }
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, [load]);

  const role: UserRole = profile?.role ?? "cashier";

  const value = useMemo(
    () => ({
      profile,
      role,
      loading,
      isSupervisor: isSupervisor(role),
      roleLabel: ROLE_LABELS[role],
      defaultRoute: getDefaultRouteForRole(role),
      canAccessRoute: (pathname: string) => canAccessRoute(role, pathname),
      reload: load,
    }),
    [profile, role, loading, load],
  );

  return (
    <UserProfileContext.Provider value={value}>
      {children}
    </UserProfileContext.Provider>
  );
}

export function useUserProfile() {
  const ctx = useContext(UserProfileContext);
  if (!ctx) {
    throw new Error(
      "useUserProfile debe usarse dentro de UserProfileProvider",
    );
  }
  return ctx;
}
