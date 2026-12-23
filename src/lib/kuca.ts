import { readFileSync } from "node:fs";
import { join } from "node:path";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";
import { estimateModel, type ModelEstimate } from "@/lib/estimate-model";
import { SCALES, type Scale } from "@/lib/razmera";

/** Fajl kuće je izvezen u ovoj razmeri. */
export const HOUSE_FILE_SCALE = 100;

/** Dimenzije i cene kuće sa početne u svakoj razmeri. Računa se pri buildu. */
export function houseEstimates(): Record<Scale, ModelEstimate> {
  const file = readFileSync(join(process.cwd(), "public/3d/kuca.stl"));
  const house = new STLLoader().parse(new Uint8Array(file).buffer);
  return Object.fromEntries(
    SCALES.map((scale) => {
      const f = HOUSE_FILE_SCALE / scale;
      return [scale, estimateModel(house.clone().scale(f, f, f))];
    }),
  ) as Record<Scale, ModelEstimate>;
}
