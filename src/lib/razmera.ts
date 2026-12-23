/** Razmere i najmanje debljine: jedan izvor za početnu, cenovnik i Uputstvo. */
export const SCALES = [50, 100, 200, 500] as const;
export type Scale = (typeof SCALES)[number];

export const SLA_MIN_MM = 0.5;
export const FDM_WALL_MIN_MM = 0.8;
/** Tanki stubovi i ograde na FDM-u traže više od zida. */
export const FDM_THIN_MIN_MM = 1.5;

export const ELEMENTS = [
  { label: "Zid, 25 cm", cm: 25, fdmMinMm: FDM_WALL_MIN_MM },
  { label: "Stub, 30 cm", cm: 30, fdmMinMm: FDM_THIN_MIN_MM },
  { label: "Ograda ili ram, 5 cm", cm: 5, fdmMinMm: FDM_THIN_MIN_MM },
] as const;

export type Verdict = "FDM" | "SLA" | "podebljati";

/** Debljina na maketi u mm i proces koji može da je odštampa. */
export function onModel(
  { cm, fdmMinMm }: { cm: number; fdmMinMm: number },
  scale: number,
): { mm: number; verdict: Verdict } {
  const mm = (cm * 10) / scale;
  return {
    mm,
    verdict: mm >= fdmMinMm ? "FDM" : mm >= SLA_MIN_MM ? "SLA" : "podebljati",
  };
}

export const fmtMm = (n: number) =>
  n.toLocaleString("sr-RS", { maximumFractionDigits: n < 10 ? 2 : 0 });
