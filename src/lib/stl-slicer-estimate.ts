/**
 * Okvirne slicer procene iz STL geometrije (mm, mm³).
 * FDM: 10% rectilinear + zid. Smola: zapremina + faktor za supporte.
 */

import { Box3, BufferGeometry, Vector3 } from "three";

export const SLICER_INFILL_RECTILINEAR = 0.1;
export const SLICER_WALL_THICKNESS_MM = 0.9;
export const PLA_DENSITY_G_PER_CM3 = 1.24;
const PLA_DENSITY_G_PER_MM3 = PLA_DENSITY_G_PER_CM3 / 1000;

/** Support strukture uvek uključeni u procenu ml smole. */
export const RESIN_SUPPORT_VOLUME_FACTOR = 1.38;

export type SolidVolumeResult = {
  solidMm3: number;
  approximate: boolean;
  note?: string;
  /** Dimenzije modela (x, y, z) u mm, kako ih slicer čita. */
  sizeMm: [number, number, number];
};

/** Najveći komad iz jednog dela u cm, od najmanje do najveće strane. SLA je Anycubic Photon Mono M7 Max. */
const MAX_PIECE_CM = { fdm: [42, 42, 50], sla: [16.4, 29.8, 30] };
type Process = keyof typeof MAX_PIECE_CM;

export const maxPiece = (process: Process) =>
  `${MAX_PIECE_CM[process].map((cm) => cm.toLocaleString("sr-RS")).join(" × ")} cm`;

/** Upozorenje na pogrešne jedinice ili razmeru pri izvozu, i na model veći od jednog komada. */
export function sizeWarning(
  sizeMm: SolidVolumeResult["sizeMm"],
  process: Process,
): string | null {
  const sides = [...sizeMm].sort((a, b) => a - b);
  if (sides[2] > 1000)
    return "Model je duži od 1 m. Proverite da li ste ga pre izvoza umanjili na razmeru makete.";
  if (sides[2] < 5)
    return "Model je manji od 5 mm. Možda je izvezen u metrima ili centimetrima umesto u milimetrima.";
  if (sides.some((mm, i) => Math.round(mm) > MAX_PIECE_CM[process][i] * 10))
    return `Model je veći od ${maxPiece(process)}, pa ga ${process === "fdm" ? "na FDM-u" : "od smole"} štampamo iz delova i spajamo.`;
  return null;
}

export type SlicerEstimate = {
  grams: number;
  volumeSolidMm3: number;
  shellVolumeMm3: number;
  infillVolumeMm3: number;
  surfaceAreaMm2: number;
  approximate: boolean;
  note?: string;
  sizeMm: SolidVolumeResult["sizeMm"];
};

export type ResinGeometryKind =
  | "thin_shell"
  | "solid_bulk"
  | "typical"
  | "unknown";

export type ResinMlEstimate = {
  ml: number;
  /** Zapremina zatvorenog mesha u ml, bez faktora za supporte. */
  geometryMl: number;
  solidMm3: number;
  approximate: boolean;
  note?: string;
  sizeMm: SolidVolumeResult["sizeMm"];
  /** Heuristika: tanki omotač vs pun volumen (za upozorenja u UI). */
  geometryKind: ResinGeometryKind;
  /** Upozorenje kada heuristika ukazuje na moguću grešku u odnosu na realan slicer. */
  geometryWarning?: string;
};

function triArea(a: Vector3, b: Vector3, c: Vector3): number {
  return b.clone().sub(a).cross(c.clone().sub(a)).length() * 0.5;
}

function signedVolumeOfTriangle(a: Vector3, b: Vector3, c: Vector3): number {
  return a.dot(b.clone().cross(c)) / 6;
}

export function computeSignedMeshVolumeMm3(geometry: BufferGeometry): number {
  const pos = geometry.attributes.position;
  if (!pos) return 0;
  const idx = geometry.index;
  const a = new Vector3();
  const b = new Vector3();
  const c = new Vector3();
  let vol = 0;
  if (idx) {
    for (let i = 0; i < idx.count; i += 3) {
      a.fromBufferAttribute(pos, idx.getX(i));
      b.fromBufferAttribute(pos, idx.getX(i + 1));
      c.fromBufferAttribute(pos, idx.getX(i + 2));
      vol += signedVolumeOfTriangle(a, b, c);
    }
  } else {
    for (let i = 0; i < pos.count; i += 3) {
      a.fromBufferAttribute(pos, i);
      b.fromBufferAttribute(pos, i + 1);
      c.fromBufferAttribute(pos, i + 2);
      vol += signedVolumeOfTriangle(a, b, c);
    }
  }
  return vol;
}

export function computeSurfaceAreaMm2(geometry: BufferGeometry): number {
  const pos = geometry.attributes.position;
  if (!pos) return 0;
  const idx = geometry.index;
  const a = new Vector3();
  const b = new Vector3();
  const c = new Vector3();
  let area = 0;
  if (idx) {
    for (let i = 0; i < idx.count; i += 3) {
      a.fromBufferAttribute(pos, idx.getX(i));
      b.fromBufferAttribute(pos, idx.getX(i + 1));
      c.fromBufferAttribute(pos, idx.getX(i + 2));
      area += triArea(a, b, c);
    }
  } else {
    for (let i = 0; i < pos.count; i += 3) {
      a.fromBufferAttribute(pos, i);
      b.fromBufferAttribute(pos, i + 1);
      c.fromBufferAttribute(pos, i + 2);
      area += triArea(a, b, c);
    }
  }
  return area;
}

const RESIN_THIN_EQUIV_MM = 0.65;
const RESIN_THICK_EQUIV_MM = 4.25;

/**
 * Približna „srednja debljina“ mm = V/A: mala vrednost ≈ tanki omotač / tanki zid,
 * velika ≈ pun (čvrst) volumen u STL-u; realan slicer sa hollowing-om često daje manje ml.
 */
export function classifyResinMeshGeometry(params: {
  solidMm3: number;
  surfaceAreaMm2: number;
  bboxVolMm3: number;
  approximate: boolean;
}): { kind: ResinGeometryKind; warning?: string } {
  const { solidMm3, surfaceAreaMm2, bboxVolMm3, approximate } = params;
  if (approximate || surfaceAreaMm2 < 1e-6) {
    return { kind: "unknown" };
  }
  const meanThicknessMm = solidMm3 / surfaceAreaMm2;
  const fillRatio = bboxVolMm3 > 0 ? solidMm3 / bboxVolMm3 : 0;

  if (meanThicknessMm < RESIN_THIN_EQUIV_MM) {
    return {
      kind: "thin_shell",
      warning:
        "Model izgleda kao tanak omotač ili nije zatvoren. Računamo zapreminu zatvorenog mesha, pa slicer sa šupljim modelom (hollowing) ili ispravnim zidovima može da pokaže drugačiji broj ml.",
    };
  }
  if (
    meanThicknessMm > RESIN_THICK_EQUIV_MM ||
    (fillRatio > 0.28 && meanThicknessMm > 2.8)
  ) {
    return {
      kind: "solid_bulk",
      warning:
        "Model je pun i masivan. Ovde računamo zapreminu mesha i okvirno 38% više za podupirače, pa broj može biti veći nego u vašem sliceru, koji obično računa sa šupljim modelom i rupama za oticanje smole.",
    };
  }
  return { kind: "typical" };
}

/** Zatvorena „čvrsta“ zapremina (mm³) ili gruba procena iz bbox-a. */
export function resolveSolidVolumeMm3(
  geometry: BufferGeometry,
): SolidVolumeResult {
  geometry.computeBoundingBox();
  const box = geometry.boundingBox ?? new Box3();
  const size = new Vector3();
  box.getSize(size);
  const bboxVol = Math.max(size.x * size.y * size.z, 1e-9);
  const sizeMm: SolidVolumeResult["sizeMm"] = [size.x, size.y, size.z];

  const volSigned = computeSignedMeshVolumeMm3(geometry);
  const volAbs = Math.abs(volSigned);
  const volRatio = volAbs / bboxVol;

  if (volAbs < 1e-3 || volRatio < 0.002) {
    return {
      solidMm3: bboxVol * 0.12,
      approximate: true,
      sizeMm,
      note:
        "Geometrija verovatno nije zatvorena, pa računamo grubu procenu iz spoljnih dimenzija modela.",
    };
  }
  return { solidMm3: volAbs, approximate: false, sizeMm };
}

export function estimatePlaSlicerGrams(geometry: BufferGeometry): SlicerEstimate {
  const { solidMm3, approximate, note, sizeMm } = resolveSolidVolumeMm3(geometry);
  const surfaceArea = computeSurfaceAreaMm2(geometry);

  const shellByWall = surfaceArea * SLICER_WALL_THICKNESS_MM;
  const shellVol = Math.min(shellByWall, solidMm3 * 0.45);
  const inner = Math.max(0, solidMm3 - shellVol);
  const infillVol = SLICER_INFILL_RECTILINEAR * inner;
  const totalMm3 = shellVol + infillVol;
  const grams = totalMm3 * PLA_DENSITY_G_PER_MM3;

  return {
    grams: Math.max(0, grams),
    volumeSolidMm3: solidMm3,
    shellVolumeMm3: shellVol,
    infillVolumeMm3: infillVol,
    surfaceAreaMm2: surfaceArea,
    approximate,
    note,
    sizeMm,
  };
}

/** ml smole (supporti uključeni preko faktora na čvrstoj zapremini). */
export function estimateResinMlWithSupports(
  geometry: BufferGeometry,
): ResinMlEstimate {
  const { solidMm3, approximate, note, sizeMm } = resolveSolidVolumeMm3(geometry);
  geometry.computeBoundingBox();
  const box = geometry.boundingBox ?? new Box3();
  const size = new Vector3();
  box.getSize(size);
  const bboxVolMm3 = Math.max(size.x * size.y * size.z, 1e-9);

  const surfaceAreaMm2 = computeSurfaceAreaMm2(geometry);
  const { kind, warning } = classifyResinMeshGeometry({
    solidMm3,
    surfaceAreaMm2,
    bboxVolMm3,
    approximate,
  });

  const geometryMl = solidMm3 / 1000;
  const ml = (solidMm3 * RESIN_SUPPORT_VOLUME_FACTOR) / 1000;
  return {
    ml: Math.max(0, ml),
    geometryMl: Math.max(0, geometryMl),
    solidMm3,
    approximate,
    note,
    sizeMm,
    geometryKind: kind,
    geometryWarning: warning,
  };
}
