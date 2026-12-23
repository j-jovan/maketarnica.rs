"use client";

import type { ReactNode } from "react";
import { Loader2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatRsd } from "@/lib/quote-engine";
import { fmtMm } from "@/lib/razmera";
import type { SolidVolumeResult } from "@/lib/stl-slicer-estimate";
import type { useStl } from "@/lib/use-stl";
import { cn } from "@/lib/utils";

type Props = {
  title: string;
  description: string;
  dropLabel: string;
  stl: ReturnType<typeof useStl>;
  /** Rezultat za učitan fajl; null dok ga nema. */
  model: {
    fileName: string;
    estimate: Pick<SolidVolumeResult, "sizeMm" | "approximate" | "note">;
  } | null;
  /** Upozorenje na dimenzije, različito za FDM i SLA. */
  warning: string | null;
  onClear: () => void;
  /** Cena materijala za ceo broj komada. */
  priceRsd: number;
  children: ReactNode;
};

/** Zajednički deo za FDM i SLA: podloga na koju se spušta STL, dimenzije i cena materijala. */
export function SlicerCard({
  title,
  description,
  dropLabel,
  stl,
  model,
  warning,
  onClear,
  priceRsd,
  children,
}: Props) {
  return (
    <section>
      <h2 className="text-4xl">{title}</h2>
      <p className="mt-2 text-muted-foreground lg:min-h-18 xl:min-h-12">{description}</p>
      <label
        {...stl.dropProps}
        className={cn(
          "mt-4 flex min-h-52 cursor-pointer flex-col items-center justify-center gap-3 rounded-lg px-6 text-center text-lg font-semibold text-primary-foreground outline-3 -outline-offset-8 outline-transparent mat-grid has-focus-visible:outline-accent",
          stl.dragOver && "outline-accent outline-dashed",
        )}
      >
        <input {...stl.inputProps} className="sr-only" />
        {stl.busy ? (
          <Loader2 className="size-8 animate-spin" aria-hidden />
        ) : (
          <Upload className="size-8" strokeWidth={1.75} aria-hidden />
        )}
        {model ? "Ubacite drugi STL" : dropLabel}
      </label>

      {stl.error ? (
        <p role="alert" className="mt-3 font-medium text-destructive">
          {stl.error}
        </p>
      ) : null}

      {model ? (
        <div className="mt-4 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <p className="min-w-0 truncate font-semibold">{model.fileName}</p>
            <Button type="button" variant="link" size="sm" className="text-sm" onClick={onClear}>
              Obrišite
            </Button>
          </div>
          <p className="tabular-nums">
            Dimenzije: {model.estimate.sizeMm.map(fmtMm).join(" × ")} mm
          </p>
          {[warning, model.estimate.note].map((text) =>
            text ? (
              <p key={text} role="status" className="font-medium text-warning">
                {text}
              </p>
            ) : null,
          )}
          {children}
          <p className="flex items-baseline justify-between gap-4 border-t-2 border-foreground pt-3">
            Cena materijala
            <span className="text-xl font-semibold tabular-nums">{formatRsd(priceRsd)}</span>
          </p>
        </div>
      ) : null}
    </section>
  );
}
