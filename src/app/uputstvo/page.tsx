import type { Metadata } from "next";
import { BookOpen } from "lucide-react";

export const metadata: Metadata = {
  title: "Uputstvo | Maketarnica.rs",
  description:
    "Kratko uputstvo za studente arhitekture: kako pripremiti STL za FDM ili resin 3D štampu makete.",
};

const steps = [
  {
    title: "Izvezite STL u milimetrima",
    body: "Pre eksportovanja proverite razmeru. Najviše problema nastaje kada model iz Rhino/SketchUp/Revit-a stigne 10x ili 1000x veći nego što treba.",
  },
  {
    title: "Zatvorite geometriju",
    body: "STL treba da bude solidan mesh bez rupa, preklapanja i duplih površina. Ako je model samo površina, slicer može da izračuna pogrešnu zapreminu.",
  },
  {
    title: "Debljine nisu render",
    body: "Stubovi, ograde i ramovi ispod približno 1.5 mm na FDM-u lako pucaju. Za fine elemente birajte resin ili ih pojednostavite.",
  },
  {
    title: "Podelite veliku maketu",
    body: "Ako ploča ili zgrada prelazi radnu zapreminu printera, bolje je planirati rezove po logici projekta nego kasnije krpiti komade.",
  },
  {
    title: "Odvojite materijale",
    body: "Urbanizam, baza i veće mase često su FDM; fasade, stepeništa i sitni detalji mogu biti resin. Kombinacija često izgleda najbolje.",
  },
  {
    title: "Pošaljite i kontekst",
    body: "Napišite razmeru, rok, broj komada i šta je najvažnije da ostane čitljivo na maketi. Tako lakše predlažemo proces i doradu.",
  },
] as const;

export default function UputstvoPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <div className="mb-12 max-w-2xl space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          <BookOpen className="size-3.5" strokeWidth={2} />
          Pre slanja fajla
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Kako da STL ne postane problem pred rok
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          Najbolja maketa počinje pre printera: dobra razmera, zatvoren mesh i
          pametno odabrani detalji štede sate čekanja, materijal i nervozu pred
          predaju.
        </p>
      </div>
      <ol className="grid gap-5 md:grid-cols-3">
        {steps.map((s, i) => (
          <li
            key={s.title}
            className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-sm"
          >
            <span className="mb-4 inline-flex size-9 items-center justify-center rounded-full bg-secondary text-sm font-bold text-secondary-foreground">
              {i + 1}
            </span>
            <h2 className="text-lg font-semibold text-foreground">{s.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {s.body}
            </p>
          </li>
        ))}
      </ol>
    </main>
  );
}
