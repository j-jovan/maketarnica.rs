"use client";

import { useCallback, useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SlicerCard } from "@/components/slicer-card";
import { pieceGrams } from "@/lib/estimate-model";
import {
  FDM_RSD_PER_GRAM,
  previewFdmMaterialRsd,
  type FdmMaterialCategory,
} from "@/lib/quote-engine";
import {
  SLICER_INFILL_RECTILINEAR,
  SLICER_WALL_THICKNESS_MM,
  estimatePlaSlicerGrams,
  sizeWarning,
  type SlicerEstimate,
} from "@/lib/stl-slicer-estimate";
import { useStl, type StlModel } from "@/lib/use-stl";

export const CATEGORY_LABELS: Record<FdmMaterialCategory, string> = {
  pla_petg: "PLA / PETG",
  tpu: "TPU / fleksibilni materijali",
  abs_asa: "ABS / ASA",
  rare_composite:
    "Woodfill / Copperfill / Bronzefill / Corkfill / Glow in the dark",
};

const CATEGORIES = Object.keys(CATEGORY_LABELS) as FdmMaterialCategory[];

type Props = {
  quantity: number;
  onFdmUpdate: (payload: {
    grams: number | null;
    category: FdmMaterialCategory;
    fileName: string | null;
  }) => void;
};

export function FdmSlicerCard({ quantity, onFdmUpdate }: Props) {
  const [model, setModel] = useState<{ fileName: string; estimate: SlicerEstimate } | null>(null);
  const [category, setCategory] = useState<FdmMaterialCategory>("pla_petg");
  const grams = model ? pieceGrams(model.estimate.grams) : null;
  const fileName = model?.fileName ?? null;

  useEffect(() => {
    onFdmUpdate({ grams, category, fileName });
  }, [grams, category, fileName, onFdmUpdate]);

  const onModel = useCallback((m: StlModel | null) => {
    setModel(m && { fileName: m.file.name, estimate: estimatePlaSlicerGrams(m.geometry) });
  }, []);
  const stl = useStl(onModel, "fdm");

  return (
    <SlicerCard
      title="FDM"
      description="Za volumene, urbanizam i radne makete. Najbrže i najpovoljnije."
      dropLabel="Ubacite STL za FDM"
      stl={stl}
      model={model}
      warning={model && sizeWarning(model.estimate.sizeMm, "fdm")}
      onClear={() => setModel(null)}
      priceRsd={previewFdmMaterialRsd(grams, category, quantity)}
    >
      <div className="space-y-1.5">
        <Label htmlFor="materijal" className="text-base">
          Materijal
        </Label>
        <Select
          items={CATEGORY_LABELS}
          value={category}
          onValueChange={(v) => setCategory(v as FdmMaterialCategory)}
        >
          <SelectTrigger id="materijal" className="h-11! w-full bg-card text-base">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CATEGORIES.map((k) => (
              <SelectItem key={k} value={k} className="py-2 text-base">
                {CATEGORY_LABELS[k]}, {FDM_RSD_PER_GRAM[k]} RSD/g
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="text-muted-foreground tabular-nums">
        <p>
          {grams} g po komadu
          {quantity > 1 ? `, ${(grams ?? 0) * quantity} g za ${quantity} kom.` : ""}, po{" "}
          {FDM_RSD_PER_GRAM[category]} RSD/g
        </p>
        <p className="mt-1 text-sm">
          Računato sa zidom od {SLICER_WALL_THICKNESS_MM.toLocaleString("sr-RS")} mm i ispunom od{" "}
          {Math.round(SLICER_INFILL_RECTILINEAR * 100)}% (rectilinear).
        </p>
      </div>
    </SlicerCard>
  );
}
