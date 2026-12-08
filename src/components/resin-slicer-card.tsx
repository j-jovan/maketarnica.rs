"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";
import { Loader2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatRsd, previewResinMaterialRsd } from "@/lib/quote-engine";
import {
  estimateResinMlWithSupports,
  RESIN_SUPPORT_VOLUME_FACTOR,
  type ResinMlEstimate,
} from "@/lib/stl-slicer-estimate";
import { ModelSize } from "@/components/model-size";

type Props = {
  quantity: number;
  onResinUpdate: (payload: { ml: number | null; fileName: string | null }) => void;
};

export function ResinSlicerCard({ quantity, onResinUpdate }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [estimate, setEstimate] = useState<ResinMlEstimate | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [ml, setMl] = useState<number | null>(null);

  useEffect(() => {
    onResinUpdate({ ml, fileName });
  }, [ml, fileName, onResinUpdate]);

  const processFile = useCallback(async (file: File) => {
    if (!file.name.toLowerCase().endsWith(".stl")) {
      setError("Molimo STL fajl (.stl).");
      setEstimate(null);
      setFileName(null);
      setMl(null);
      return;
    }
    setLoading(true);
    setError(null);
    setEstimate(null);
    setFileName(file.name);
    try {
      const buf = await file.arrayBuffer();
      const loader = new STLLoader();
      const geometry = loader.parse(buf);
      const est = estimateResinMlWithSupports(geometry);
      geometry.dispose();
      setEstimate(est);
      setMl(Math.max(0.01, Math.round(est.ml * 100) / 100));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Neuspelo učitavanje STL-a.");
      setFileName(null);
      setMl(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const onInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const f = e.target.files?.[0];
      e.target.value = "";
      if (f) void processFile(f);
    },
    [processFile],
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragOver(false);
      const f = e.dataTransfer.files?.[0];
      if (f) void processFile(f);
    },
    [processFile],
  );

  const onDragOverZone = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.types.includes("Files")) {
      e.dataTransfer.dropEffect = "copy";
    }
  }, []);

  const clear = useCallback(() => {
    setEstimate(null);
    setFileName(null);
    setMl(null);
    setError(null);
  }, []);

  const preview = previewResinMaterialRsd(ml, quantity);

  return (
    <Card className="overflow-hidden rounded-2xl border border-border bg-card shadow-md shadow-primary/5">
      <CardHeader className="space-y-1 border-b border-border bg-gradient-to-r from-primary/[0.06] via-transparent to-secondary/50 pb-5">
        <CardTitle className="text-lg font-bold tracking-tight text-foreground">
          SLA/resin za detalje koji moraju da se vide
        </CardTitle>
        <CardDescription className="text-sm leading-relaxed text-muted-foreground">
          Za fasade, stepeništa, ograde, nameštaj i sitne elemente. Računamo
          zatvorenu zapreminu mesha u ml + faktor za supporte; ispod prikazujemo
          i osnovnu zapreminu da lakše uporedite sa svojim slicerom.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5 pt-6">
        <input
          ref={inputRef}
          type="file"
          accept=".stl,.STL,model/stl"
          className="sr-only"
          onChange={onInputChange}
        />
        <div
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragEnter={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setDragOver(true);
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setDragOver(false);
            }
          }}
          onDragOver={onDragOverZone}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className={`flex w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-10 text-center transition outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 ${
            dragOver
              ? "border-primary bg-primary/10"
              : "border-primary/25 bg-muted/30 hover:border-primary/45 hover:bg-muted/50"
          }`}
        >
          {loading ? (
            <Loader2
              className="pointer-events-none size-8 animate-spin text-primary"
              aria-hidden
            />
          ) : (
            <Upload
              className="pointer-events-none size-8 text-primary"
              strokeWidth={1.5}
              aria-hidden
            />
          )}
          <span className="pointer-events-none text-sm font-semibold text-foreground">
            Prevuci STL za SLA/resin ili klikni za izbor
          </span>
        </div>

        {error ? (
          <p className="text-center text-sm text-destructive">{error}</p>
        ) : null}

        {estimate && ml != null ? (
          <div className="space-y-4 rounded-xl border border-border bg-background/80 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-medium text-foreground">{fileName}</p>
              <Button type="button" variant="ghost" size="sm" onClick={clear}>
                Obriši
              </Button>
            </div>
            <ModelSize size={estimate.sizeMm} />
            {estimate.approximate ? (
              <p className="text-xs text-amber-800">Približna procena geometrije.</p>
            ) : null}
            {estimate.note ? (
              <p className="text-xs leading-relaxed text-amber-800">{estimate.note}</p>
            ) : null}
            {estimate.geometryWarning ? (
              <div
                role="status"
                className="rounded-lg border border-amber-500/50 bg-amber-500/10 px-3 py-2 text-left text-xs leading-relaxed text-amber-950 dark:text-amber-100"
              >
                <p className="font-semibold text-amber-900 dark:text-amber-50">
                  Heuristika mesha
                </p>
                <p className="mt-1">{estimate.geometryWarning}</p>
              </div>
            ) : null}
            <div className="border-t border-border pt-4 text-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Slicer računa
              </p>
              <p className="mt-1 text-lg font-bold tabular-nums text-foreground">
                {ml.toLocaleString("sr-RS", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}{" "}
                ml po komadu
                {quantity > 1 ? (
                  <span className="block pt-1 text-sm font-semibold text-muted-foreground">
                    (
                    {(ml * quantity).toLocaleString("sr-RS", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}{" "}
                    ml za {quantity} kom.)
                  </span>
                ) : null}
              </p>
              <p className="mx-auto mt-2 max-w-[28ch] text-center text-[11px] leading-snug text-muted-foreground">
                Mesh bez supporta:{" "}
                <span className="font-semibold tabular-nums text-foreground">
                  {estimate.geometryMl.toLocaleString("sr-RS", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{" "}
                  ml
                </span>
                {" · "}
                faktor supporta{" "}
                <span className="tabular-nums">
                  ×{RESIN_SUPPORT_VOLUME_FACTOR.toLocaleString("sr-RS", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>{" "}
                → ukupno gore.
              </p>
            </div>
            <div className="border-t border-border pt-4 text-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Procena (materijal)
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-primary">
                {formatRsd(preview)}
              </p>
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
