import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { WorkPhoto } from "@/components/work-photo";
import { RADOVI } from "@/lib/radovi";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Radovi",
  description:
    "Arhitektonske makete koje smo odštampali: stambena zgrada u dve boje, kampus sa sitnim rasterom fasade i volumeni. Šta ide na FDM, a šta na SLA.",
};

const modelTypes = [
  {
    title: "Urbanističke ploče",
    process: "FDM",
    body: "Kontekst, parcele i volumeni koje treba proveriti pre finalne prezentacije.",
  },
  {
    title: "Konceptualni volumeni",
    process: "FDM",
    body: "Čisti oblici i dovoljno čvrsta geometrija da maketa preživi put do fakulteta.",
  },
  {
    title: "Detalji fasade",
    process: "SLA",
    body: "Ritam prozora, rasteri, ograde, stepeništa i sitni elementi.",
  },
  {
    title: "Finalna prezentaciona maketa",
    process: "FDM i SLA",
    body: "FDM telo, SLA detalji, boja, oslikavanje i po potrebi LED rasveta.",
  },
  {
    title: "Specijalni materijali",
    process: "FDM",
    body: "Woodfill, copperfill, bronzefill, corkfill, glow in the dark i TPU, kad materijal treba da bude deo koncepta.",
  },
] as const;

export default function ModeliPage() {
  const [building, street, yard, campus, printing, printing2, workshop] = RADOVI;
  return (
    <main className="mx-auto max-w-7xl px-4 pt-12 pb-24 sm:px-8 sm:pt-16">
      <h1 className="max-w-3xl text-6xl sm:text-7xl">Makete koje smo odštampali</h1>

      <div className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2">
        <WorkPhoto photo={building} className="sm:col-span-2" />
        <WorkPhoto photo={street} />
        <WorkPhoto photo={yard} />
        <WorkPhoto photo={campus} imageClassName="sm:aspect-[5/4]" />
        <WorkPhoto photo={printing} imageClassName="sm:aspect-[5/4]" />
        <WorkPhoto photo={printing2} imageClassName="sm:aspect-[4/3]" />
        <WorkPhoto photo={workshop} imageClassName="sm:aspect-[4/3] object-[0%]" />
      </div>

      <section className="mt-24">
        <h2 className="text-5xl sm:text-6xl">Šta ide na FDM, a šta na SLA</h2>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
          Velike mase i urbanizam najčešće idu na FDM. Sitni elementi,
          perforacije i detalji fasade bolje prolaze na SLA štampi.
        </p>
        <dl className="mt-8 border-t-2 border-foreground">
          {modelTypes.map((m) => (
            <div
              key={m.title}
              className="grid gap-x-8 gap-y-1 border-b py-5 md:grid-cols-[1fr_7rem_1.6fr] md:items-baseline"
            >
              <dt className="font-heading text-3xl leading-none font-extrabold">{m.title}</dt>
              <dd className="font-semibold text-primary">{m.process}</dd>
              <dd className="text-muted-foreground">{m.body}</dd>
            </div>
          ))}
        </dl>
        <Link href="/kalkulator" className={cn(buttonVariants({ size: "lg" }), "mt-10")}>
          Uporedite cene za svoj STL
        </Link>
      </section>
    </main>
  );
}
