"use client";

import { useCallback, useEffect, useState } from "react";
import { SlicerCard } from "@/components/slicer-card";
import { pieceMl } from "@/lib/estimate-model";
import { RESIN_RSD_PER_ML, previewResinMaterialRsd } from "@/lib/quote-engine";
import {
  RESIN_SUPPORT_VOLUME_FACTOR,
  estimateResinMlWithSupports,
  sizeWarning,
  type ResinMlEstimate,
} from "@/lib/stl-slicer-estimate";
import { useStl, type StlModel } from "@/lib/use-stl";

const fmtMl = (n: number) =>
  n.toLocaleString("sr-RS", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

type Props = {
  quantity: number;
  onResinUpdate: (payload: { ml: number | null; fileName: string | null }) => void;
};

export function ResinSlicerCard({ quantity, onResinUpdate }: Props) {
  const [model, setModel] = useState<{ fileName: string; estimate: ResinMlEstimate } | null>(null);
  const ml = model ? pieceMl(model.estimate.ml) : null;
  const fileName = model?.fileName ?? null;

  useEffect(() => {
    onResinUpdate({ ml, fileName });
  }, [ml, fileName, onResinUpdate]);

  const onModel = useCallback((m: StlModel | null) => {
    setModel(m && { fileName: m.file.name, estimate: estimateResinMlWithSupports(m.geometry) });
  }, []);
  const stl = useStl(onModel, "sla");

  return (
    <SlicerCard
      title="SLA (smola)"
      description="Za fasade, stepeništa, ograde, nameštaj i sitne elemente koji moraju da se vide."
      dropLabel="Ubacite STL za SLA"
      stl={stl}
      model={model}
      warning={model && sizeWarning(model.estimate.sizeMm, "sla")}
      onClear={() => setModel(null)}
      priceRsd={previewResinMaterialRsd(ml, quantity)}
    >
      {model && ml != null ? (
        <>
          {model.estimate.geometryWarning ? (
            <p role="status" className="font-medium text-warning">
              {model.estimate.geometryWarning}
            </p>
          ) : null}
          <div className="text-muted-foreground tabular-nums">
            <p>
              {fmtMl(ml)} ml po komadu
              {quantity > 1 ? `, ${fmtMl(ml * quantity)} ml za ${quantity} kom.` : ""}, po{" "}
              {RESIN_RSD_PER_ML} RSD/ml
            </p>
            <p className="mt-1 text-sm">
              Sam model je {fmtMl(model.estimate.geometryMl)} ml, a za podupirače računamo još{" "}
              {Math.round((RESIN_SUPPORT_VOLUME_FACTOR - 1) * 100)}%.
            </p>
          </div>
        </>
      ) : null}
    </SlicerCard>
  );
}
