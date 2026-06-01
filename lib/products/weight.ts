export const WEIGHT_STEP_KG = 0.1;
export const MIN_WEIGHT_KG = 0.001;

export function roundWeightKg(value: number) {
  return Math.round(value * 1000) / 1000;
}

export function isValidWeightKg(value: number) {
  return Number.isFinite(value) && value >= MIN_WEIGHT_KG;
}
