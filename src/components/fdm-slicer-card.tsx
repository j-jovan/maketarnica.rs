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
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  type FdmMaterialCategory,
  formatRsd,
  previewFdmMaterialRsd,
} from "@/lib/quote-engine";
import {
  SLICER_INFILL_RECTILINEAR,
  SLICER_WALL_THICKNESS_MM,
  estimatePlaSlicerGrams,
  type SlicerEstimate,
} from "@/lib/stl-slicer-estimate";
import { ModelSize } from "@/components/model-size";

export const CATEGORY_LABELS: Record<FdmMaterialCategory, string> = {
  pla_petg: "PLA / PETG",
  tpu: "TPU / fleksibilni materijali",
  abs_asa: "ABS / ASA",
  rare_composite:
    "Woodfill / Copperfill / Bronzefill / Corkfill / Glow in the dark",
};

type Props = {
  quantity: number;
  onFdmUpdate: (payload: {
    grams: number | null;
    category: FdmMaterialCategory;
    fileName: string | null;
  }) => void;
};

export function FdmSlicerCard({ quantity, onFdmUpdate }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [estimate, setEstimate] = useState<SlicerEstimate | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [category, setCategory] = useState<FdmMaterialCategory>("pla_petg");
  const [grams, setGrams] = useState<number | null>(null);

  useEffect(() => {
    onFdmUpdate({ grams, category, fileName });
  }, [grams, category, fileName, onFdmUpdate]);

  const processFile = useCallback(async (file: File) => {
    if (!file.name.toLowerCase().endsWith(".stl")) {
      setError("Molimo STL fajl (.stl).");
      setEstimate(null);
      setFileName(null);
      setGrams(null);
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
      const est = estimatePlaSlicerGrams(geometry);
      geometry.dispose();
      setEstimate(est);
      setGrams(Math.max(1, Math.round(est.grams)));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Neuspelo učitavanje STL-a.");
      setFileName(null);
      setGrams(null);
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
    setGrams(null);
    setError(null);
  }, []);

  const preview = previewFdmMaterialRsd(grams, category, quantity);

  return (
    <Card className="overflow-hidden rounded-2xl border border-border bg-card shadow-md shadow-primary/5">
      <CardHeader className="space-y-1 border-b border-border bg-gradient-to-r from-secondary/60 via-transparent to-primary/[0.06] pb-5">
        <CardTitle className="text-lg font-bold tracking-tight text-foreground">
          FDM za volumene i radne makete
        </CardTitle>
        <CardDescription className="text-sm leading-relaxed text-muted-foreground">
          Ubacite STL kada vam treba brzo i povoljno telo makete, urbanizam ili
          provera razmere. Radimo PLA/PETG, TPU, ABS/ASA i specijalne filamente
          poput woodfill, copperfill, bronzefill, corkfill i glow in the dark.
          Procena koristi{" "}
          <strong>{Math.round(SLICER_INFILL_RECTILINEAR * 100)}% rectilinear</strong>{" "}
          infill i zid <strong>{SLICER_WALL_THICKNESS_MM} mm</strong>.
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
            Prevuci STL za FDM ili klikni za izbor
          </span>
        </div>

        {error ? (
          <p className="text-center text-sm text-destructive">{error}</p>
        ) : null}

        {estimate && grams != null ? (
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
            <div className="space-y-2">
              <Label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Grupa materijala
              </Label>
              <Select
                value={category}
                onValueChange={(v) => setCategory(v as FdmMaterialCategory)}
              >
                <SelectTrigger className="rounded-xl border-border bg-background/80 shadow-none">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-border">
                  {(Object.keys(CATEGORY_LABELS) as FdmMaterialCategory[]).map((k) => (
                    <SelectItem key={k} value={k}>
                      {CATEGORY_LABELS[k]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="border-t border-border pt-4 text-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Slicer računa
              </p>
              <p className="mt-1 text-lg font-bold tabular-nums text-foreground">
                {grams} g po komadu
                {quantity > 1 ? (
                  <span className="block pt-1 text-sm font-semibold text-muted-foreground">
                    ({grams * quantity} g za {quantity} kom.)
                  </span>
                ) : null}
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
