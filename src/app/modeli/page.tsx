import type { Metadata } from "next";
import Link from "next/link";
import { Layers } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { WorkPhoto } from "@/components/work-photo";
import { RADOVI } from "@/lib/radovi";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Šta štampamo",
  description:
    "Primeri arhitektonskih maketa koje studenti mogu da pripreme za FDM i SLA/resin 3D štampu.",
};

const modelTypes = [
  {
    title: "Urbanističke ploče",
    body: "Brzi FDM za kontekst, parcele, volumene i radne makete koje treba proveriti pre finalne prezentacije.",
  },
  {
    title: "Konceptualni volumeni",
    body: "Čisti oblici, jasna skala i dovoljno čvrsta geometrija da maketa preživi transport do faksa.",
  },
  {
    title: "Detalji fasade",
    body: "SLA/resin za ritam prozora, rastere, ograde, stepeništa i sitne elemente koje render ne može da zameni.",
  },
  {
    title: "Finalna prezentaciona maketa",
    body: "Kombinujemo FDM telo, SLA/resin detalje, boju, oslikavanje i po potrebi LED rasvetu kada maketa treba da izgleda spremno za odbranu.",
  },
  {
    title: "Specijalni materijali",
    body: "Radimo i woodfill, copperfill, bronzefill, corkfill, glow in the dark, TPU i druge filamente kada materijal treba da bude deo koncepta.",
  },
] as const;

export default function ModeliPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-accent/35 bg-accent/20 px-3 py-1 text-xs font-semibold text-accent-foreground">
            <Layers className="size-3.5" strokeWidth={2} />
            Primeri radova
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Šta možemo da izvučemo iz vašeg STL-a
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
            Nije svaka arhitektonska maketa za isti proces. Velike mase i
            urbanizam najčešće idu na FDM; sitni elementi, perforacije i detalji
            fasade mnogo bolje prolaze na SLA/resin štampi. Cilj je da izaberemo
            proces koji čuva ideju, rok i budžet.
          </p>
        </div>
        <Link
          href="/kalkulator"
          className={cn(
            buttonVariants({ size: "lg" }),
            "rounded-full px-8 shadow-md shadow-primary/20",
          )}
        >
          Proveri svoj STL
        </Link>
      </div>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {modelTypes.map((item) => (
          <article
            key={item.title}
            className="rounded-2xl border border-border bg-card p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <h2 className="text-lg font-semibold text-foreground">{item.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {item.body}
            </p>
          </article>
        ))}
      </div>

      <section className="mt-16">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Radovi iz radionice
        </h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {RADOVI.map((photo) => (
            <WorkPhoto key={photo.src} photo={photo} />
          ))}
        </div>
      </section>

      <div className="mt-8 rounded-2xl border border-dashed border-primary/25 bg-gradient-to-br from-card to-primary/[0.04] p-8 text-center">
        <p className="text-sm font-medium leading-relaxed text-muted-foreground">
          Najbrži test: ubacite isti STL u FDM i SLA/resin kalkulator. Odmah
          vidite grame, mililitre i okvirnu cenu, pa možemo zajedno da odlučimo
          šta ima smisla štampati, bojiti, oslikavati ili osvetliti.
        </p>
      </div>
    </main>
  );
}
