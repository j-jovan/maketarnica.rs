"use client";

import { useCallback, useMemo, useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { CATEGORY_LABELS, FdmSlicerCard } from "@/components/fdm-slicer-card";
import { ResinSlicerCard } from "@/components/resin-slicer-card";
import {
  FINISHING_FLAT_RSD,
  FINISHING_PERCENT,
  GROUP_DISCOUNT_RATE,
  GROUP_DISCOUNT_THRESHOLD,
  computeProjectQuote,
  formatRsd,
  type FdmMaterialCategory,
  type PickupLocationId,
} from "@/lib/quote-engine";
import { LOCATIONS, PAYMENT, mailtoHref, whatsappHref } from "@/lib/contact";
import { cn } from "@/lib/utils";

const PICKUP: readonly { id: PickupLocationId; title: string; address: string }[] =
  LOCATIONS;

export function InstantQuoteForm() {
  const [fdmGrams, setFdmGrams] = useState<number | null>(null);
  const [fdmFile, setFdmFile] = useState<string | null>(null);
  const [resinFile, setResinFile] = useState<string | null>(null);
  const [fdmCategory, setFdmCategory] = useState<FdmMaterialCategory>("pla_petg");
  const [resinMl, setResinMl] = useState<number | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [finishing, setFinishing] = useState(false);
  const [pickup, setPickup] = useState<PickupLocationId>("centar");
  const [safeDelivery, setSafeDelivery] = useState(false);

  const onFdmUpdate = useCallback(
    (p: {
      grams: number | null;
      category: FdmMaterialCategory;
      fileName: string | null;
    }) => {
      setFdmGrams(p.grams);
      setFdmCategory(p.category);
      setFdmFile(p.fileName);
    },
    [],
  );

  const onResinUpdate = useCallback(
    (p: { ml: number | null; fileName: string | null }) => {
      setResinMl(p.ml);
      setResinFile(p.fileName);
    },
    [],
  );

  const quote = useMemo(
    () =>
      computeProjectQuote({
        fdmGramsPerUnit: fdmGrams ?? 0,
        fdmCategory,
        resinMlPerUnit: resinMl ?? 0,
        quantity,
        professionalFinishing: finishing,
      }),
    [fdmGrams, fdmCategory, resinMl, quantity, finishing],
  );

  const orderText = useMemo(() => {
    const lines = ["Zdravo, šaljem model na proveru."];
    if (fdmFile)
      lines.push(
        `FDM: ${fdmFile}, ${fdmGrams != null ? `oko ${Math.round(fdmGrams)} g po komadu, ` : ""}${CATEGORY_LABELS[fdmCategory]}`,
      );
    if (resinFile)
      lines.push(
        `SLA: ${resinFile}${resinMl != null ? `, oko ${Math.round(resinMl)} ml po komadu` : ""}`,
      );
    lines.push(`Količina: ${quantity}`);
    if (finishing) lines.push("Dorada za prezentaciju: da");
    lines.push(`Preuzimanje: ${PICKUP.find((x) => x.id === pickup)?.title}`);
    if (safeDelivery) lines.push("Pažljivo pakovanje ili dostava: da");
    if (quote.ukupnoRsd > 0)
      lines.push(`Okvirna cena iz kalkulatora: ${formatRsd(quote.ukupnoRsd)}`);
    lines.push("Razmera:", "Rok predaje:", "", "STL šaljem u sledećoj poruci.");
    return lines.join("\n");
  }, [fdmFile, fdmGrams, fdmCategory, resinFile, resinMl, quantity, finishing, pickup, safeDelivery, quote.ukupnoRsd]);

  const summary = [
    fdmFile ? { label: "FDM materijal", rsd: quote.fdmMaterialRsd } : null,
    resinFile ? { label: "SLA materijal", rsd: quote.resinMaterialRsd } : null,
    quote.groupDiscountApplied && quote.groupDiscountRsd > 0
      ? { label: "Popust na količinu", rsd: -quote.groupDiscountRsd }
      : null,
    quote.finishingApplied ? { label: "Dorada", rsd: quote.finishingExtraRsd } : null,
  ].filter((x) => x !== null);

  return (
    <div className="grid gap-x-12 gap-y-14 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
      <div className="grid gap-x-8 gap-y-12 md:grid-cols-2">
        <FdmSlicerCard quantity={quantity} onFdmUpdate={onFdmUpdate} />
        <ResinSlicerCard quantity={quantity} onResinUpdate={onResinUpdate} />

        <section className="grid gap-x-8 gap-y-8 border-t-2 border-foreground pt-6 md:col-span-2 md:grid-cols-2">
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="qty" className="text-base font-semibold">
                Količina
              </Label>
              <Input
                id="qty"
                type="number"
                inputMode="numeric"
                min={0}
                step={1}
                value={Number.isNaN(quantity) ? "" : quantity}
                onChange={(e) =>
                  setQuantity(Math.max(0, parseInt(e.target.value, 10) || 0))
                }
                className="h-11 w-28 bg-card text-base md:text-base"
              />
              <p className="text-muted-foreground">
                Od {GROUP_DISCOUNT_THRESHOLD} komada materijal je{" "}
                {Math.round(GROUP_DISCOUNT_RATE * 100)}% jeftiniji.
              </p>
            </div>

            <div className="flex items-start gap-3">
              <Checkbox
                id="finish"
                checked={finishing}
                onCheckedChange={(c) => setFinishing(c === true)}
                className="mt-0.5 size-5 bg-card"
              />
              <div>
                <Label htmlFor="finish" className="text-base font-semibold">
                  Dorada za prezentaciju
                </Label>
                <p className="mt-1 text-muted-foreground">
                  Brušenje, kitovanje i primer kad maketa treba da izgleda
                  uredno na odbrani: {formatRsd(FINISHING_FLAT_RSD)} i još{" "}
                  {Math.round(FINISHING_PERCENT * 100)}% na cenu materijala.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Checkbox
                id="safe"
                checked={safeDelivery}
                onCheckedChange={(c) => setSafeDelivery(c === true)}
                className="mt-0.5 size-5 bg-card"
              />
              <div>
                <Label htmlFor="safe" className="text-base font-semibold">
                  Pažljivo pakovanje ili dostava
                </Label>
                <p className="mt-1 text-muted-foreground">
                  Tanki detalji i smola mogu da puknu u transportu. Označite za
                  fine fasade, tanke stubove i ograde, ili ako maketu šaljemo
                  taksijem ili Glovom.
                </p>
              </div>
            </div>
          </div>

          <div>
            <h2 id="preuzimanje" className="font-sans text-base leading-normal font-semibold">
              Preuzimanje
            </h2>
            <RadioGroup
              aria-labelledby="preuzimanje"
              value={pickup}
              onValueChange={(v) => setPickup(v as PickupLocationId)}
              className="mt-2 gap-0 overflow-hidden rounded-lg border bg-card"
            >
              {PICKUP.map((p) => (
                <label
                  key={p.id}
                  className="flex cursor-pointer items-start gap-3 p-4 not-first:border-t has-[[data-checked]]:bg-secondary"
                >
                  <RadioGroupItem value={p.id} id={p.id} className="mt-1" />
                  <span>
                    <span className="block font-semibold">{p.title}</span>
                    <span className="block text-muted-foreground">{p.address}</span>
                  </span>
                </label>
              ))}
            </RadioGroup>
            <p className="mt-3 text-muted-foreground">
              Termin dogovaramo porukom, praktično u bilo koje doba.
            </p>
          </div>
        </section>
      </div>

      <aside className="rounded-lg bg-secondary p-6 lg:sticky lg:top-20">
        <h2 className="font-sans text-base leading-none font-semibold">Okvirna cena</h2>
        <p
          aria-live="polite"
          className="mt-3 font-heading text-6xl leading-none font-extrabold tabular-nums"
        >
          {formatRsd(quote.ukupnoRsd)}
        </p>
        {summary.length > 0 ? (
          <dl className="mt-5 space-y-1.5 tabular-nums">
            {summary.map((x) => (
              <div key={x.label} className="flex justify-between gap-4">
                <dt className="text-muted-foreground">{x.label}</dt>
                <dd>{formatRsd(x.rsd)}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="mt-4 text-muted-foreground">
            Ubacite STL u FDM ili SLA polje. Ako ubacite oba, cene se sabiraju.
          </p>
        )}
        <div className="mt-6 grid gap-3">
          <a
            href={whatsappHref(orderText)}
            target="_blank"
            rel="noreferrer"
            className={cn(buttonVariants({ size: "lg" }))}
          >
            Pošaljite na WhatsApp
          </a>
          <a
            href={mailtoHref("Porudžbina makete", orderText)}
            className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
          >
            Pošaljite mejlom
          </a>
        </div>
        <div className="mt-5 space-y-3 text-[0.9375rem] text-muted-foreground">
          <p>
            Otvara se poruka sa podacima iz kalkulatora. STL zakačite u istu
            prepisku, pa potvrđujemo cenu i rok.
          </p>
          <p>
            Kalkulator čita fajl samo u vašem pregledaču. Ono što nam pošaljete
            brišemo čim završimo projekat.
          </p>
          <p>
            Plaćanje: {PAYMENT}. Za veoma velike modele tražimo avans. Cena hitne
            izrade je po dogovoru.
          </p>
        </div>
      </aside>
    </div>
  );
}
