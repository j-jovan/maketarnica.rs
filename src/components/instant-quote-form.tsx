"use client";

import { useCallback, useMemo, useState } from "react";
import { Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { CATEGORY_LABELS, FdmSlicerCard } from "@/components/fdm-slicer-card";
import { ResinSlicerCard } from "@/components/resin-slicer-card";
import {
  computeProjectQuote,
  formatRsd,
  type FdmMaterialCategory,
  type PickupLocationId,
} from "@/lib/quote-engine";
import { LOCATIONS, mailtoHref, whatsappHref } from "@/lib/contact";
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

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,220px)] lg:items-start">
      <FdmSlicerCard quantity={quantity} onFdmUpdate={onFdmUpdate} />
      <ResinSlicerCard quantity={quantity} onResinUpdate={onResinUpdate} />

      <aside className="lg:sticky lg:top-24 lg:row-span-2">
        <Card className="overflow-hidden rounded-2xl border border-primary/15 bg-gradient-to-b from-card via-card to-primary/[0.06] shadow-lg shadow-primary/10">
          <CardHeader className="border-b border-border pb-4">
            <CardTitle className="text-sm font-bold uppercase tracking-[0.15em] text-primary">
              Rezultat
            </CardTitle>
            <CardDescription className="text-xs leading-relaxed text-muted-foreground">
              Jedan iznos za planiranje: materijal, grupni studentski popust i
              dorada ako je uključena.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 pt-6">
            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Ukupno
              </p>
              <p className="mt-2 text-3xl font-bold tabular-nums tracking-tight text-primary">
                {formatRsd(quote.ukupnoRsd)}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                Konačnu cenu potvrđujemo kad pregledamo fajl. Za veoma velike
                modele tražimo avans.
              </p>
            </div>
            {quote.groupDiscountApplied ? (
              <Badge
                variant="secondary"
                className="w-full justify-center rounded-full border border-accent/40 bg-accent/25 py-1.5 text-xs font-semibold tracking-wide text-accent-foreground"
              >
                Uključen grupni studentski popust
              </Badge>
            ) : null}
          </CardContent>
        </Card>
      </aside>

      <div className="lg:col-span-2">
        <Card className="overflow-hidden rounded-2xl border border-border bg-card shadow-md shadow-primary/5">
          <CardContent className="space-y-8 pt-8">
            <div className="grid gap-6 sm:max-w-md">
              <div className="space-y-2">
                <Label
                  htmlFor="qty"
                  className="text-xs font-semibold uppercase tracking-widest text-muted-foreground"
                >
                  Količina
                </Label>
                <Input
                  id="qty"
                  type="number"
                  min={0}
                  step={1}
                  value={Number.isNaN(quantity) ? "" : quantity}
                  onChange={(e) =>
                    setQuantity(Math.max(0, parseInt(e.target.value, 10) || 0))
                  }
                  className="rounded-xl border-border bg-background/80 shadow-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <Checkbox
                  id="finish"
                  checked={finishing}
                  onCheckedChange={(c) => setFinishing(c === true)}
                  className="mt-1 rounded-md border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
                />
                <div>
                  <Label
                    htmlFor="finish"
                    className="text-sm font-semibold text-foreground"
                  >
                    Dorada za prezentacionu maketu
                  </Label>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Brušenje, kitovanje i primer kada maketa treba da izgleda
                    uredno na odbrani. Uračunava se u ukupno.
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t border-border pt-8">
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                Preuzimanje po dogovoru
              </p>
              <RadioGroup
                value={pickup}
                onValueChange={(v) => setPickup(v as PickupLocationId)}
                className="grid gap-3 sm:grid-cols-1"
              >
                {PICKUP.map((p) => (
                  <label
                    key={p.id}
                    className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-background/60 p-4 shadow-sm transition hover:border-primary/35 hover:bg-card has-[[data-slot=radio-group-item][data-checked]]:border-primary has-[[data-slot=radio-group-item][data-checked]]:bg-primary/[0.06] has-[[data-slot=radio-group-item][data-checked]]:shadow-md"
                  >
                    <RadioGroupItem
                      value={p.id}
                      id={p.id}
                      className="mt-1 border-primary text-primary"
                    />
                    <span>
                      <span className="block text-sm font-semibold text-foreground">
                        {p.title}
                      </span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                        {p.address}
                      </span>
                    </span>
                  </label>
                ))}
              </RadioGroup>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                Ako rok ne čeka, možemo poslati maketu i taksijem ili Glovom uz
                prethodni dogovor oko pakovanja i vremena preuzimanja.
              </p>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <Checkbox
                    id="safe"
                    checked={safeDelivery}
                    onCheckedChange={(c) => setSafeDelivery(c === true)}
                    className="mt-1 rounded-md border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <Label
                        htmlFor="safe"
                        className="text-sm font-semibold text-foreground"
                      >
                        Pažljivo pakovanje / dostava
                      </Label>
                      <Tooltip>
                        <TooltipTrigger
                          type="button"
                          className="inline-flex rounded-full border-0 bg-primary/10 p-1.5 text-primary transition hover:bg-primary/15"
                          aria-label="Informacije o lomljivim modelima"
                        >
                          <Info className="size-3.5" strokeWidth={2} />
                        </TooltipTrigger>
                        <TooltipContent
                          sideOffset={6}
                          className="max-w-xs rounded-xl border border-border bg-popover text-xs leading-relaxed text-popover-foreground shadow-lg"
                        >
                          Tanki detalji i smola mogu puknuti pri transportu.
                          Označite ako želite posebno pakovanje, slanje taksijem
                          ili Glovom, ili pažljiviju predaju na dogovorenoj
                          lokaciji.
                        </TooltipContent>
                      </Tooltip>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Preporučeno za fine fasade, tanke stubove, ograde i SLA/resin detalje.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <a
                  href={whatsappHref(orderText)}
                  target="_blank"
                  rel="noreferrer"
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "h-12 w-full rounded-full text-sm font-semibold shadow-md shadow-primary/20 sm:w-auto sm:px-10",
                  )}
                >
                  Pošalji na WhatsApp
                </a>
                <a
                  href={mailtoHref("Porudžbina makete", orderText)}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-12 w-full rounded-full border-primary/25 text-sm font-semibold sm:w-auto sm:px-8",
                  )}
                >
                  Pošalji mejlom
                </a>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Otvara se poruka sa podacima iz kalkulatora. STL fajl zakačite u
                istu prepisku, pa potvrđujemo cenu i rok. Kalkulator čita STL
                samo u vašem pregledaču i nigde ga ne šalje, a fajlove koje nam
                pošaljete brišemo čim završimo projekat.
              </p>
            </div>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Lokacija:{" "}
              <span className="font-medium text-foreground">
                {PICKUP.find((x) => x.id === pickup)?.title}
              </span>
              {safeDelivery ? (
                <span className="text-foreground">
                  {" "}
                  · Pažljivo pakovanje / dostava po dogovoru
                </span>
              ) : null}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
