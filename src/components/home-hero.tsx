"use client";

import { Component, useCallback, useEffect, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Loader2, Upload } from "lucide-react";
import type { BufferGeometry } from "three";
import { buttonVariants } from "@/components/ui/button";
import type { ModelEstimate } from "@/lib/estimate-model";
import { formatRsd } from "@/lib/quote-engine";
import { ELEMENTS, SCALES, fmtMm, onModel, type Scale, type Verdict } from "@/lib/razmera";
import { handOffStl, stlLoader, useStl, type StlModel } from "@/lib/use-stl";
import { cn } from "@/lib/utils";

const MatScene = dynamic(() => import("@/components/mat-scene"), { ssr: false });

/** Bez WebGL-a ostaje čista podloga; cene i razmere rade i bez 3D prikaza. */
class SceneBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <div className="mat-grid size-full" /> : this.props.children;
  }
}

const [, COLUMN, RAILING] = ELEMENTS;
const VERDICT_TEXT: Record<Verdict, string> = {
  FDM: "može na FDM-u",
  SLA: "za SLA",
  podebljati: "pretanko, podebljati",
};

/** Tekst preko scene propušta miš do makete, osim na dugmadima i linkovima. */
const overlay =
  "pointer-events-none relative z-10 mx-auto max-w-7xl px-4 sm:px-8 [&_a]:pointer-events-auto [&_button]:pointer-events-auto [&_label]:pointer-events-auto";

/** Centrira model i spušta ga na podlogu. */
function settle(geometry: BufferGeometry) {
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox!;
  return geometry.translate(-(min.x + max.x) / 2, -(min.y + max.y) / 2, -min.z);
}

type Props = {
  house: Record<Scale, ModelEstimate>;
  houseFileScale: number;
};

export function HomeHero({ house, houseFileScale }: Props) {
  const [scale, setScale] = useState<Scale>(100);
  const [houseGeometry, setHouseGeometry] = useState<BufferGeometry | null>(null);
  const [own, setOwn] = useState<(StlModel & { estimate: ModelEstimate }) | null>(null);

  useEffect(() => {
    // Bez kuće ostaje prazna podloga, a brojevi su već na stranici.
    stlLoader()
      .then((loader) => loader.loadAsync("/3d/kuca.stl"))
      .then((g) => setHouseGeometry(settle(g)), () => {});
  }, []);

  const onOwnModel = useCallback(async (m: StlModel | null) => {
    const { estimateModel } = await import("@/lib/estimate-model");
    setOwn(m && { ...m, geometry: settle(m.geometry), estimate: estimateModel(m.geometry) });
  }, []);
  const stl = useStl(onOwnModel);

  const estimate = own?.estimate ?? house[scale];
  const column = onModel(COLUMN, scale);
  const railing = onModel(RAILING, scale);

  return (
    <section
      {...stl.dropProps}
      className="relative overflow-hidden bg-mat text-primary-foreground lg:min-h-[min(calc(100svh-3.5rem),52rem)]"
    >
      <div className={cn(overlay, "pt-10 sm:pt-14")}>
        <div className="lg:max-w-[33rem]">
          <h1 className="text-[clamp(3.25rem,13vw,5.75rem)] leading-[0.92]">
            Maketa za predaju, gotova za 1 do 2 dana.
          </h1>
          <p className="mt-5 max-w-lg text-lg text-primary-foreground/90">
            Štampamo arhitektonske makete iz vašeg STL-a, od plastike (FDM) ili
            smole (SLA). Cenu vidite odmah, a hitna izrada može i isti dan.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <label
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-14 cursor-pointer px-7 text-lg has-focus-visible:ring-3 has-focus-visible:ring-primary-foreground",
              )}
            >
              <input {...stl.inputProps} className="sr-only" />
              {stl.busy ? (
                <Loader2 className="size-5 animate-spin" aria-hidden />
              ) : (
                <Upload className="size-5" aria-hidden />
              )}
              {own ? "Ubacite drugi STL" : "Ubacite STL i vidite cenu"}
            </label>
            <Link href="/uputstvo" className="underline underline-offset-4">
              Kako se izvozi STL
            </Link>
          </div>
          {stl.error ? (
            <p role="alert" className="mt-4 max-w-md font-medium text-accent">
              {stl.error}
            </p>
          ) : null}
        </div>
      </div>

      <div className="h-72 mask-[linear-gradient(to_bottom,black_85%,transparent)] sm:h-96 lg:absolute lg:inset-0 lg:h-auto lg:mask-[linear-gradient(to_right,transparent_30%,black_54%)]">
        <SceneBoundary>
          <MatScene
            geometry={own?.geometry ?? houseGeometry}
            sizeMm={estimate.sizeMm}
            factor={own ? 1 : houseFileScale / scale}
          />
        </SceneBoundary>
      </div>

      <div className={cn(overlay, "pt-2 pb-10 lg:pt-9 lg:pb-14")}>
        <div className="max-w-[29rem]">
          {own ? (
            <p className="flex flex-wrap items-baseline justify-between gap-x-4">
              <span className="min-w-0 truncate text-lg font-semibold">{own.file.name}</span>
              <button
                type="button"
                onClick={() => setOwn(null)}
                className="cursor-pointer underline underline-offset-4"
              >
                Ukloni model
              </button>
            </p>
          ) : (
            <fieldset>
              <legend className="mb-2">Kuća sa podloge u razmeri</legend>
              <div className="grid grid-cols-4 overflow-hidden rounded-md border border-mat-line/60">
                {SCALES.map((s) => (
                  <label
                    key={s}
                    className="cursor-pointer border-mat-line/60 py-2.5 text-center font-semibold tabular-nums not-first:border-l hover:bg-mat-deep has-checked:bg-primary-foreground has-checked:text-foreground has-focus-visible:outline-3 has-focus-visible:-outline-offset-3 has-focus-visible:outline-accent"
                  >
                    <input
                      type="radio"
                      name="razmera"
                      value={s}
                      checked={s === scale}
                      onChange={() => setScale(s)}
                      className="sr-only"
                    />
                    1:{s}
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          <dl
            aria-live="polite"
            className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 tabular-nums [&_dt]:text-primary-foreground/75"
          >
            <dt>Dimenzije</dt>
            <dd>{estimate.sizeMm.map(fmtMm).join(" × ")} mm</dd>
            {own ? null : (
              <>
                <dt>Stub od 30 cm</dt>
                <dd>
                  {fmtMm(column.mm)} mm, {VERDICT_TEXT[column.verdict]}
                </dd>
                <dt>Ograda od 5 cm</dt>
                <dd>
                  {fmtMm(railing.mm)} mm, {VERDICT_TEXT[railing.verdict]}
                </dd>
              </>
            )}
            <dt>FDM, od PLA</dt>
            <dd className="font-semibold">oko {formatRsd(estimate.fdmRsd)}</dd>
            <dt>SLA, od smole</dt>
            <dd>
              <span className="font-semibold">oko {formatRsd(estimate.slaRsd)}</span>
              {estimate.bulky ? " kao pun, šuplji je jeftiniji" : null}
            </dd>
          </dl>
          {own?.estimate.warning ? (
            <p role="status" className="mt-3 font-medium text-accent">
              {own.estimate.warning}
            </p>
          ) : null}
          {own ? (
            <div className="mt-5 flex flex-wrap gap-3">
              {(["fdm", "sla"] as const).map((process) => (
                <Link
                  key={process}
                  href="/kalkulator"
                  onClick={() => handOffStl(own.file, process)}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "border-primary-foreground/60 hover:bg-primary-foreground hover:text-foreground",
                  )}
                >
                  Nastavite sa {process.toUpperCase()}
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      {stl.dragOver ? (
        <p className="pointer-events-none absolute inset-3 z-20 grid place-items-center rounded-lg border-2 border-dashed border-accent bg-mat/90 font-heading text-5xl font-extrabold">
          Spustite STL na podlogu
        </p>
      ) : null}
    </section>
  );
}
