/**
 * Maketarnica.rs — procena porudžbine (materijal + opcije).
 * Stope se ne prikazuju u UI; samo izlazni iznosi.
 */

export type PickupLocationId = "medakovic_2" | "centar" | "vidikovac";

/** FDM grupe materijala (interne stope po gramu). */
export type FdmMaterialCategory =
  | "pla_petg"
  | "tpu"
  | "abs_asa"
  | "rare_composite";

const FDM_RSD_PER_GRAM: Record<FdmMaterialCategory, number> = {
  pla_petg: 15,
  tpu: 20,
  abs_asa: 25,
  rare_composite: 35,
};

const RESIN_RSD_PER_ML = 25;

export const GROUP_DISCOUNT_THRESHOLD = 5;
export const GROUP_DISCOUNT_RATE = 0.15;

export const FINISHING_PERCENT = 0.2;
export const FINISHING_FLAT_RSD = 2400;

export type ProjectQuoteInput = {
  fdmGramsPerUnit: number;
  fdmCategory: FdmMaterialCategory;
  resinMlPerUnit: number;
  quantity: number;
  professionalFinishing: boolean;
};

export type ProjectQuoteResult = {
  fdmMaterialRsd: number;
  resinMaterialRsd: number;
  materialSubtotalRsd: number;
  groupDiscountApplied: boolean;
  groupDiscountRsd: number;
  /** Materijal nakon studentskog popusta, bez dorade. */
  medjubirRsd: number;
  finishingApplied: boolean;
  finishingExtraRsd: number;
  ukupnoRsd: number;
};

function clampNonNeg(n: number): number {
  if (!Number.isFinite(n) || n < 0) return 0;
  return n;
}

export function previewFdmMaterialRsd(
  gramsPerUnit: number | null,
  category: FdmMaterialCategory,
  quantity: number,
): number {
  if (gramsPerUnit == null) return 0;
  const qty = Math.max(0, Math.floor(quantity));
  const g = clampNonNeg(gramsPerUnit);
  const rate = FDM_RSD_PER_GRAM[category] ?? FDM_RSD_PER_GRAM.pla_petg;
  return g * rate * qty;
}

export function previewResinMaterialRsd(
  mlPerUnit: number | null,
  quantity: number,
): number {
  if (mlPerUnit == null) return 0;
  const qty = Math.max(0, Math.floor(quantity));
  return clampNonNeg(mlPerUnit) * RESIN_RSD_PER_ML * qty;
}

export function computeProjectQuote(input: ProjectQuoteInput): ProjectQuoteResult {
  const qty = Math.max(0, Math.floor(input.quantity));
  const g = clampNonNeg(input.fdmGramsPerUnit);
  const ml = clampNonNeg(input.resinMlPerUnit);
  const fdmRate = FDM_RSD_PER_GRAM[input.fdmCategory] ?? FDM_RSD_PER_GRAM.pla_petg;
  const fdmMaterialRsd = g * fdmRate * qty;
  const resinMaterialRsd = ml * RESIN_RSD_PER_ML * qty;
  const materialSubtotalRsd = fdmMaterialRsd + resinMaterialRsd;
  const groupDiscountApplied = qty >= GROUP_DISCOUNT_THRESHOLD;
  const groupDiscountRsd = groupDiscountApplied
    ? materialSubtotalRsd * GROUP_DISCOUNT_RATE
    : 0;
  const medjubirRsd = materialSubtotalRsd - groupDiscountRsd;
  const finishingApplied = input.professionalFinishing;
  const finishingExtraRsd = finishingApplied
    ? FINISHING_FLAT_RSD + medjubirRsd * FINISHING_PERCENT
    : 0;
  const ukupnoRsd = finishingApplied
    ? medjubirRsd + finishingExtraRsd
    : medjubirRsd;
  return {
    fdmMaterialRsd,
    resinMaterialRsd,
    materialSubtotalRsd,
    groupDiscountApplied,
    groupDiscountRsd,
    medjubirRsd,
    finishingApplied,
    finishingExtraRsd,
    ukupnoRsd,
  };
}

export function formatRsd(value: number): string {
  return new Intl.NumberFormat("sr-RS", {
    style: "currency",
    currency: "RSD",
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}
