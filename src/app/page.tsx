import type { Metadata } from "next";
import Link from "next/link";
import { MapPinned, Palette, Printer, Sparkles, Truck, Zap } from "lucide-react";
import { HomeHeroCanvas } from "@/components/home-hero-canvas";
import { WorkPhoto } from "@/components/work-photo";
import { RADOVI } from "@/lib/radovi";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const highlights = [
  {
    icon: Printer,
    title: "FDM i SLA štampa u jednom procesu",
    body: "FDM za volumene, urbanizam i veće baze; SLA za fasade, stepeništa, enterijer, nameštaj i detalje koji moraju da ostanu čitljivi.",
    tint: "from-primary/15 to-primary/5",
    iconClass: "text-primary",
  },
  {
    icon: Sparkles,
    title: "Od PLA do specijalnih filamenata",
    body: "Štampamo PLA/PETG, TPU, ABS/ASA, woodfill, copperfill, bronzefill, corkfill, glow in the dark i druge materijale po dogovoru.",
    tint: "from-accent/30 to-accent/10",
    iconClass: "text-accent-foreground",
  },
  {
    icon: MapPinned,
    title: "Preuzimanje i dostava po dogovoru",
    body: "Preuzimanje je moguće na tri zone: Medaković 2, centar grada ili Vidikovac. Možemo poslati i taksijem ili Glovom kada rok ne čeka.",
    tint: "from-secondary to-primary/10",
    iconClass: "text-secondary-foreground",
  },
] as const;

const capabilities = [
  {
    icon: Palette,
    title: "Štampa u boji i oslikavanje",
    body: "Možemo štampati u različitim bojama, pripremiti kontrastne delove i ručno oslikati zone koje treba da nose ideju projekta.",
  },
  {
    icon: Zap,
    title: "Svetlo kroz model",
    body: "Po dogovoru uvodimo struju kroz maketu: LED osvetljenje, svetleće enterijere, naglašene komunikacije ili akcenat na konceptu.",
  },
  {
    icon: Truck,
    title: "Finalna predaja bez lutanja",
    body: "Pakovanje, dogovor oko preuzimanja i slanje taksijem/Glovom kada je važno da maketa stigne brzo i bez lomljenja.",
  },
] as const;

export const metadata: Metadata = {
  title: "3D štampa arhitektonskih maketa",
  description:
    "FDM i SLA 3D štampa arhitektonskih maketa za studente: boja, oslikavanje, specijalni materijali i pickup u Beogradu.",
};

export default function Home() {
  return (
    <main>
      <section className="relative overflow-hidden border-b border-border/60">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_circle_at_15%_20%,oklch(0.82_0.1_72/0.35),transparent_55%),radial-gradient(700px_circle_at_90%_10%,oklch(0.55_0.12_232/0.2),transparent_50%)]"
          aria-hidden
        />
        <div className="relative mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:gap-16 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary">
              <span className="size-1.5 rounded-full bg-accent shadow-[0_0_0_3px_oklch(0.82_0.1_72/0.35)]" />
              Beograd · FDM i SLA štampa za arhitekturu
            </div>
            <h1 className="text-4xl font-bold leading-[1.1] tracking-tight text-foreground sm:text-5xl lg:text-[3.15rem]">
              Maketa za predaju,{" "}
              <span className="bg-gradient-to-r from-primary via-primary to-accent bg-clip-text text-transparent">
                bez izgubljene noći
              </span>{" "}
              oko štampe.
            </h1>
            <p className="max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
              Štampamo arhitektonske makete FDM i SLA tehnologijom: od brzih
              volumena i urbanizma do finih fasada, oslikanih detalja i modela
              koji svetle. Pošaljite STL i dobijte jasnu procenu pre finalne
              izrade.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/kalkulator"
                className={cn(
                  buttonVariants({ variant: "default", size: "lg" }),
                  "h-12 rounded-full px-8 text-sm font-semibold shadow-md shadow-primary/25",
                )}
              >
                Izračunaj cenu
              </Link>
              <Link
                href="/modeli"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-12 rounded-full border-primary/25 bg-card/80 px-8 text-sm font-semibold backdrop-blur-sm hover:border-primary/45 hover:bg-card",
                )}
              >
                Vidi šta štampamo
              </Link>
            </div>
            <dl className="grid max-w-lg grid-cols-3 gap-4 border-t border-border/80 pt-8 text-center sm:text-left">
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                  Izrada
                </dt>
                <dd className="mt-1 text-lg font-bold text-foreground">1 do 2 dana</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                  Hitno
                </dt>
                <dd className="mt-1 text-lg font-bold text-primary">isti dan</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                  Preuzimanje
                </dt>
                <dd className="mt-1 text-lg font-bold text-foreground">3 lokacije</dd>
              </div>
            </dl>
          </div>
          <div>
            <HomeHeroCanvas />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 sm:pt-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-primary">
              Iz radionice
            </h2>
            <p className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Makete koje smo štampali
            </p>
          </div>
          <Link
            href="/modeli"
            className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
          >
            Sve fotke
          </Link>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {RADOVI.slice(0, 3).map((photo) => (
            <WorkPhoto key={photo.src} photo={photo} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="mb-12 max-w-2xl">
          <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-primary">
            Zašto studenti biraju Maketarnicu
          </h2>
          <p className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Kad rok stiže, maketa mora da bude predvidiva.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {highlights.map((x) => (
            <div
              key={x.title}
              className="group relative overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div
                className={cn(
                  "mb-5 inline-flex size-12 items-center justify-center rounded-xl bg-gradient-to-br shadow-inner ring-1 ring-black/5",
                  x.tint,
                )}
              >
                <x.icon className={cn("size-6", x.iconClass)} strokeWidth={1.5} />
              </div>
              <h3 className="text-lg font-semibold text-foreground">{x.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {x.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-border/80 bg-card/45 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-10 max-w-2xl">
            <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-primary">
              Više od same štampe
            </h2>
            <p className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Maketa može da bude u boji, oslikana i osvetljena.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Ako vam treba prezentacioni efekat, možemo da kombinujemo materijale,
              boje, ručnu doradu i jednostavnu rasvetu kroz model.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {capabilities.map((x) => (
              <article
                key={x.title}
                className="rounded-2xl border border-border bg-background/80 p-6 shadow-sm"
              >
                <div className="mb-5 inline-flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <x.icon className="size-6" strokeWidth={1.5} />
                </div>
                <h3 className="text-lg font-semibold text-foreground">{x.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {x.body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border/80 bg-gradient-to-r from-primary/[0.07] via-accent/[0.08] to-primary/[0.06] py-14 sm:py-16">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6">
          <div>
            <p className="text-sm font-semibold text-primary">
              Prvi korak
            </p>
            <p className="mt-2 max-w-xl text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              Ubacite STL u kalkulator i za minut znate da li ste bliže FDM-u,
              SLA/resin štampi ili kombinaciji oba procesa.
            </p>
          </div>
          <Link
            href="/kalkulator"
            className={cn(
              buttonVariants({ variant: "secondary", size: "lg" }),
              "shrink-0 rounded-full border border-primary/15 bg-card px-8 text-sm font-semibold text-primary shadow-sm hover:bg-card",
            )}
          >
            Otvori procenu
          </Link>
        </div>
      </section>
    </main>
  );
}
