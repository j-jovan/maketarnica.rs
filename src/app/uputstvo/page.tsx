import type { Metadata } from "next";
import { BookOpen } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const metadata: Metadata = {
  title: "Uputstvo",
  description:
    "Kako izvesti STL iz Revita, ArchiCAD-a, SketchUp-a i Rhina i koliko tanki elementi mogu da budu na maketi za FDM i SLA štampu.",
};

const steps = [
  {
    title: "Izvezite STL u milimetrima",
    body: "Pre izvoza umanjite model na razmeru makete (za 1:100 delite sa 100). Najviše problema nastaje kad model stigne 10 ili 1000 puta veći nego što treba. Kalkulator prikazuje dimenzije, pa grešku vidite odmah.",
  },
  {
    title: "Zatvorite geometriju",
    body: "STL treba da bude solidan mesh bez rupa, preklapanja i duplih površina. Ako je model samo površina, slicer može da izračuna pogrešnu zapreminu.",
  },
  {
    title: "Debljine nisu render",
    body: "Stubovi, ograde i ramovi ispod približno 1,5 mm na FDM-u lako pucaju. Za fine elemente birajte resin ili ih pojednostavite. Tabela ispod pokazuje šta staje u koju razmeru.",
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

const exportGuides = [
  {
    app: "Revit",
    body: "Revit nema ugrađen izvoz u STL. Instalirajte besplatan Autodeskov dodatak STL Exporter, otvorite 3D pogled i pokrenite ga iz kartice Add-Ins. Za jedinice izaberite milimetre.",
  },
  {
    app: "ArchiCAD",
    body: "U 3D prozoru izaberite File > Save As i tip fajla STL. Pre toga sakrijte slojeve koji ne idu na maketu, na primer nameštaj i zone.",
  },
  {
    app: "SketchUp",
    body: "File > Export > 3D Model, pa format STL, a u opcijama milimetri. Model treba da bude grupa koju Entity Info prikazuje kao Solid Group. Ako nije, geometrija verovatno ima rupu.",
  },
  {
    app: "Rhino",
    body: "Izaberite objekte, pa File > Export Selected i tip STL. Jedinice dokumenta treba da budu milimetri (Options > Units). Kad Rhino pita za gustinu mreže, srednja je dovoljna za maketu.",
  },
] as const;

const SCALES = [50, 100, 200, 500] as const;
const SLA_MIN_MM = 0.5;
/** fdmMinMm: okvirna granica za FDM; tanki stubovi i ograde traže više od zida. */
const elements = [
  { label: "Zid, 25 cm", cm: 25, fdmMinMm: 0.8 },
  { label: "Stub, 30 cm", cm: 30, fdmMinMm: 1.5 },
  { label: "Ograda ili ram, 5 cm", cm: 5, fdmMinMm: 1.5 },
] as const;

const fmt = (n: number) => n.toLocaleString("sr-RS", { maximumFractionDigits: 2 });

function verdict(mm: number, fdmMinMm: number) {
  if (mm >= fdmMinMm) return { text: "FDM", className: "text-muted-foreground" };
  if (mm >= SLA_MIN_MM) return { text: "SLA", className: "text-primary" };
  return { text: "podebljati", className: "text-amber-800" };
}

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
          Većina problema sa maketom nastaje pre štampe, u fajlu. Ovih šest
          provera i uputstvo za izvoz ispod štede vreme pred predaju.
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

      <section className="mt-16">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Izvoz STL-a iz programa
        </h2>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {exportGuides.map((g) => (
            <article
              key={g.app}
              className="rounded-2xl border border-border bg-card p-6 shadow-sm"
            >
              <h3 className="text-lg font-semibold text-foreground">{g.app}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {g.body}
              </p>
            </article>
          ))}
        </div>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          Ako izvoz ne uspe, napišite nam u kom programu radite i šta se desilo.
        </p>
      </section>

      <section className="mt-16">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Koliko tanko može da bude
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Debljina na maketi je stvarna debljina podeljena razmerom. Ispod svake
          vrednosti piše koji proces je može da odštampa.
        </p>
        <div className="mt-6 rounded-2xl border border-border bg-card p-2 shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Element</TableHead>
                {SCALES.map((sc) => (
                  <TableHead key={sc} className="text-right">
                    1:{sc}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {elements.map((el) => (
                <TableRow key={el.label}>
                  <TableCell className="font-medium text-foreground">{el.label}</TableCell>
                  {SCALES.map((sc) => {
                    const mm = (el.cm * 10) / sc;
                    const v = verdict(mm, el.fdmMinMm);
                    return (
                      <TableCell key={sc} className="text-right tabular-nums">
                        <span className="block whitespace-nowrap text-foreground">
                          {fmt(mm)} mm
                        </span>
                        <span className={`block text-xs ${v.className}`}>{v.text}</span>
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Okvirne granice: na FDM-u zid od 0,8 mm, a stub ili ograda od 1,5 mm.
          Na SLA/resin štampi oko 0,5 mm. Tanje elemente podebljajte u modelu ili
          ih izostavite.
        </p>
      </section>
    </main>
  );
}
