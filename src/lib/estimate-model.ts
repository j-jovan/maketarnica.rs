import type { BufferGeometry } from "three";
import { previewFdmMaterialRsd, previewResinMaterialRsd } from "@/lib/quote-engine";
import {
  estimatePlaSlicerGrams,
  estimateResinMlWithSupports,
  sizeWarning,
  type SolidVolumeResult,
} from "@/lib/stl-slicer-estimate";

/** Zaokruživanje po komadu, isto na početnoj i u kalkulatoru da se cene poklope. */
export const pieceGrams = (grams: number) => Math.max(1, Math.round(grams));
export const pieceMl = (ml: number) => Math.max(0.01, Math.round(ml * 100) / 100);

export type ModelEstimate = {
  sizeMm: SolidVolumeResult["sizeMm"];
  /** Jedan komad od PLA. */
  fdmRsd: number;
  /** Jedan komad od smole, sa podupiračima. */
  slaRsd: number;
  /** Masivan model: cena smole pada ako se izdubi. */
  bulky: boolean;
  /** Pogrešne jedinice ili razmera pri izvozu, ili model veći od jednog komada. */
  warning: string | null;
};

export function estimateModel(geometry: BufferGeometry): ModelEstimate {
  const fdm = estimatePlaSlicerGrams(geometry);
  const sla = estimateResinMlWithSupports(geometry);
  return {
    sizeMm: fdm.sizeMm,
    fdmRsd: previewFdmMaterialRsd(pieceGrams(fdm.grams), "pla_petg", 1),
    slaRsd: previewResinMaterialRsd(pieceMl(sla.ml), 1),
    bulky: sla.geometryKind === "solid_bulk",
    warning: sizeWarning(fdm.sizeMm, "fdm") ?? sizeWarning(fdm.sizeMm, "sla"),
  };
}
