import {
  History,
  LayoutDashboard,
  Package,
  ShoppingCart,
  Warehouse,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  highlight?: boolean;
  supervisorOnly?: boolean;
};

export const NAV_ITEMS: NavItem[] = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard, supervisorOnly: true },
  {
    title: "Caja",
    href: "/pos",
    icon: ShoppingCart,
    highlight: true,
  },
  { title: "Productos", href: "/productos", icon: Package, supervisorOnly: true },
  { title: "Stock", href: "/stock", icon: Warehouse, supervisorOnly: true },
  { title: "Historial", href: "/historial", icon: History, supervisorOnly: true },
];
