import type { Metadata } from "next";
import {
  ELEMENTS,
  FDM_THIN_MIN_MM,
  FDM_WALL_MIN_MM,
  SCALES,
  SLA_MIN_MM,
  fmtMm,
  onModel,
  type Verdict,
} from "@/lib/razmera";
import { maxPiece } from "@/lib/stl-slicer-estimate";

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
    body: "STL treba da bude zatvoren mesh bez rupa, preklapanja i duplih površina. Ako je model samo površina, slicer može da izračuna pogrešnu zapreminu.",
  },
  {
    title: "Podebljajte tanke delove",
    body: "Stubovi, ograde i ramovi ispod približno 1,5 mm na FDM-u lako pucaju. Za fine elemente birajte SLA ili ih pojednostavite. Tabela na dnu pokazuje šta staje u koju razmeru.",
  },
  {
    title: "Podelite veliku maketu",
    body: `Najveći komad iz jednog dela je ${maxPiece("fdm")} na FDM-u i ${maxPiece("sla")} od smole. Ako je ploča ili zgrada veća, planirajte rezove po logici projekta, na primer po spratovima ili lamelama.`,
  },
  {
    title: "Odvojite materijale",
    body: "Urbanizam, baza i veće mase često su FDM, a fasade, stepeništa i sitni detalji SLA. Kombinacija često izgleda najbolje.",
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

const VERDICT_CLASS: Record<Verdict, string> = {
  FDM: "text-primary",
  SLA: "text-foreground",
  podebljati: "text-destructive",
};

const heading = "text-5xl sm:text-6xl";

export default function UputstvoPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 pt-12 pb-24 sm:px-8 sm:pt-16">
      <header className="max-w-3xl">
        <h1 className="text-6xl sm:text-7xl">Kako da STL ne postane problem pred rok</h1>
        <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
          Većina problema sa maketom nastaje pre štampe, u fajlu. Ovih šest
          provera štedi vreme pred predaju.
        </p>
      </header>

      <ul className="mt-12 grid gap-x-12 border-t-2 border-foreground md:grid-cols-2">
        {steps.map((s) => (
          <li key={s.title} className="border-b py-6">
            <h2 className="font-sans text-lg leading-snug font-semibold">{s.title}</h2>
            <p className="mt-1.5 max-w-prose text-muted-foreground">{s.body}</p>
          </li>
        ))}
      </ul>

      <section className="mt-24">
        <h2 className={heading}>Kako se izvozi STL</h2>
        <div className="mt-8 grid gap-x-12 gap-y-8 md:grid-cols-2">
          {exportGuides.map((g) => (
            <article key={g.app}>
              <h3 className="font-heading text-3xl leading-none font-extrabold">{g.app}</h3>
              <p className="mt-2 max-w-prose text-muted-foreground">{g.body}</p>
            </article>
          ))}
        </div>
        <p className="mt-8 text-muted-foreground">
          Ako izvoz ne uspe, napišite nam u kom programu radite i šta se desilo.
        </p>
      </section>

      <section className="mt-24">
        <h2 className={heading}>Koliko tanko može da bude</h2>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
          Debljina na maketi je stvarna debljina podeljena razmerom. Ispod svake
          vrednosti piše koji proces može da je odštampa.
        </p>
        <table className="mt-8 w-full text-left tabular-nums sm:text-lg">
          <thead>
            <tr className="border-b-2 border-foreground [&_th]:py-3 [&_th]:font-semibold">
              <th scope="col">Element</th>
              {SCALES.map((sc) => (
                <th key={sc} scope="col" className="pl-2 text-right">
                  1:{sc}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ELEMENTS.map((el) => (
              <tr key={el.label} className="border-b align-top [&_td]:py-4 [&_th]:py-4">
                <th scope="row" className="font-semibold">
                  {el.label}
                </th>
                {SCALES.map((sc) => {
                  const { mm, verdict } = onModel(el, sc);
                  return (
                    <td key={sc} className="pl-2 text-right">
                      <span className="block whitespace-nowrap">{fmtMm(mm)} mm</span>
                      <span className={`block text-sm font-semibold sm:text-base ${VERDICT_CLASS[verdict]}`}>
                        {verdict}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-5 max-w-2xl text-muted-foreground">
          Okvirne granice: na FDM-u zid od {fmtMm(FDM_WALL_MIN_MM)} mm, a stub
          ili ograda od {fmtMm(FDM_THIN_MIN_MM)} mm. Na SLA štampi oko{" "}
          {fmtMm(SLA_MIN_MM)} mm. Tanje elemente podebljajte u modelu ili ih
          izostavite.
        </p>
      </section>
    </main>
  );
}
