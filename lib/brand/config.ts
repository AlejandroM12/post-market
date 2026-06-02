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
      "Escaneo, búsqueda y cobro en segundos. Diseñada para atender sin filas.",
  },
  {
    title: "Stock en tiempo real",
    description:
      "Inventario actualizado con cada venta. Alertas cuando un producto se está agotando.",
  },
  {
    title: "Roles y permisos",
    description:
      "Cajeros en caja, supervisores con acceso completo. Cada persona ve lo que necesita.",
  },
  {
    title: "Historial e informes",
    description:
      "Ventas, movimientos y reportes claros para entender cómo le va a tu negocio.",
  },
  {
    title: "Apariencia a tu medida",
    description:
      "Modo claro, oscuro o automático. Elegí el color de acento de tu negocio desde Configuración.",
  },
] as const;

export const LANDING_SHOWCASE = [
  {
    id: "pos",
    eyebrow: "Caja rápida",
    title: "Escaneá productos y cobrá en segundos",
    description:
      "Interfaz pensada para el mostrador: scanner siempre listo, productos visuales y carrito claro.",
    image: "/brand/screenshots/pos.png",
  },
  {
    id: "dashboard",
    eyebrow: "Dashboard",
    title: "Visualizá ventas, stock y métricas en tiempo real",
    description:
      "Resumen del día, tendencias y alertas importantes desde un panel simple y directo.",
    image: "/brand/screenshots/dashboard.png",
  },
  {
    id: "stock",
    eyebrow: "Control de stock",
    title: "Gestioná inventario y alertas desde un solo lugar",
    description:
      "Estados crítico, bajo y normal. Ajustes con historial para saber qué pasó y cuándo.",
    image: null,
  },
] as const;

export type LandingShowcaseId = (typeof LANDING_SHOWCASE)[number]["id"];

export const LANDING_COMPATIBILITY = [
  { label: "Lector de código de barras", detail: "USB o Bluetooth" },
  { label: "Impresora térmica", detail: "Tickets al instante" },
  { label: "Productos por peso", detail: "Verdulería y carnicería" },
  { label: "Pantalla táctil", detail: "Ideal para mostrador" },
  { label: "PLU de balanza", detail: "Códigos de 5 dígitos" },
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
