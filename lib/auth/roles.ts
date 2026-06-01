export type UserRole = "cashier" | "supervisor";

export const USER_ROLES: UserRole[] = ["cashier", "supervisor"];

export const ROLE_LABELS: Record<UserRole, string> = {
  cashier: "Cajero",
  supervisor: "Supervisor",
};

/** Rutas permitidas por rol (prefijo). Supervisor tiene acceso total. */
export const SUPERVISOR_ROUTES = [
  "/dashboard",
  "/pos",
  "/productos",
  "/stock",
  "/historial",
] as const;

export const CASHIER_ROUTES = ["/pos"] as const;

export function isUserRole(value: string | null | undefined): value is UserRole {
  return value === "cashier" || value === "supervisor";
}

export function getDefaultRouteForRole(role: UserRole) {
  return role === "cashier" ? "/pos" : "/dashboard";
}

export function canAccessRoute(role: UserRole, pathname: string) {
  if (role === "supervisor") return true;
  return CASHIER_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}

export function isSupervisor(role: UserRole) {
  return role === "supervisor";
}
