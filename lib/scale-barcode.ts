/** Resultado al leer un código EAN-13 de peso variable (balanza). */
export type ScaleBarcodeResult = {
  plu: string;
  weightKg: number;
  raw: string;
};

/**
 * EAN-13 peso variable (prefijo 20–29).
 * Estructura: 2 + PLU (5 dígitos) + peso en gramos (5 dígitos) + dígito control.
 * Ej.: …01250 → 1,250 kg
 */
export function parseScaleBarcode(code: string): ScaleBarcodeResult | null {
  const digits = code.replace(/\D/g, "");
  if (digits.length !== 13) return null;

  const prefix = Number(digits.slice(0, 2));
  if (prefix < 20 || prefix > 29) return null;

  const plu = digits.slice(2, 7);
  const grams = Number(digits.slice(7, 12));
  if (!Number.isFinite(grams) || grams <= 0) return null;

  const weightKg = grams / 1000;
  if (weightKg <= 0 || weightKg > 999) return null;

  return { plu, weightKg, raw: digits };
}

export function normalizePlu(plu: string) {
  return plu.replace(/\D/g, "").padStart(5, "0");
}
