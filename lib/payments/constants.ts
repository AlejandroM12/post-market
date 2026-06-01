export const PAYMENT_METHODS = [
  { id: "cash", label: "Efectivo", shortLabel: "Efectivo" },
  { id: "card", label: "Tarjeta", shortLabel: "Tarjeta" },
  { id: "qr", label: "QR", shortLabel: "QR" },
  { id: "transfer", label: "Transferencia", shortLabel: "Transf." },
] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number]["id"];

const PAYMENT_METHOD_SET = new Set<string>(PAYMENT_METHODS.map((m) => m.id));

export function isPaymentMethod(value: string | null | undefined): value is PaymentMethod {
  return value != null && PAYMENT_METHOD_SET.has(value);
}

export function paymentMethodLabel(method: PaymentMethod | string | null | undefined) {
  const found = PAYMENT_METHODS.find((m) => m.id === method);
  return found?.label ?? "Efectivo";
}

export function paymentMethodShortLabel(method: PaymentMethod | string | null | undefined) {
  const found = PAYMENT_METHODS.find((m) => m.id === method);
  return found?.shortLabel ?? "Efectivo";
}

export const PAYMENT_METHOD_FILTER_OPTIONS = [
  { id: "all" as const, label: "Todos los pagos" },
  ...PAYMENT_METHODS.map((m) => ({ id: m.id, label: m.label })),
];

export type PaymentMethodFilter = (typeof PAYMENT_METHOD_FILTER_OPTIONS)[number]["id"];
