export const BRAND = {
  name: "Mercatto",
  tagline: "El POS moderno para minimarkets",
  description:
    "Caja rápida, control de stock e historial de ventas en un solo lugar. Diseñado para negocios reales.",
  domain: "mercatto.app",
  url: "https://mercatto.app",
  email: "hola@mercatto.app",
  supportEmail: "soporte@mercatto.app",
  locale: "es-CL",
} as const;

export const BRAND_FEATURES = [
  {
    title: "Caja ultrarrápida",
    description:
      "Escaneo, búsqueda y cobro en segundos. Atajos de teclado y foco automático en el scanner.",
  },
  {
    title: "Stock en tiempo real",
    description:
      "Inventario actualizado con cada venta. Alertas de stock bajo y ajustes con historial.",
  },
  {
    title: "Roles y permisos",
    description:
      "Cajeros en caja, supervisores con acceso completo. Multi-tenant listo para escalar.",
  },
  {
    title: "Historial e informes",
    description:
      "Ventas, movimientos e importaciones. Gráficos y top productos para decidir mejor.",
  },
  {
    title: "Productos por peso",
    description:
      "Verdulería y carnicería con precio por kilo. Badge claro y flujo de cobro integrado.",
  },
  {
    title: "Tu marca, tu estilo",
    description:
      "Modo claro u oscuro, paletas de acento y datos del negocio en tickets e impresión.",
  },
] as const;

export const BRAND_SCREENSHOTS = [
  {
    id: "pos",
    label: "Caja",
    title: "Punto de venta diseñado para velocidad",
    description:
      "Scanner dominante, catálogo visual por categoría y carrito con feedback instantáneo.",
  },
  {
    id: "dashboard",
    label: "Panel",
    title: "Métricas claras desde el primer vistazo",
    description:
      "Ventas del día, productos activos y alertas de stock en un dashboard ejecutivo.",
  },
  {
    id: "stock",
    label: "Stock",
    title: "Inventario bajo control",
    description:
      "Estados crítico, bajo y normal. Ajustes manuales con trazabilidad completa.",
  },
  {
    id: "history",
    label: "Historial",
    title: "Todo queda registrado",
    description:
      "Ventas, movimientos, importaciones y ediciones. Detalle de ticket incluido.",
  },
] as const;

export type BrandScreenshotId = (typeof BRAND_SCREENSHOTS)[number]["id"];

/** Assets estáticos en /public/brand — listos para marketing y redes. */
export const BRAND_ASSETS = {
  logoMark: "/brand/logo-mark.png",
  logoSvg: "/brand/logo.svg",
  favicon: "/brand/favicon.svg",
  ogImage: "/brand/og-image.png",
  screenshots: {
    pos: "/brand/screenshots/pos.png",
    dashboard: "/brand/screenshots/dashboard.png",
  },
} as const;
