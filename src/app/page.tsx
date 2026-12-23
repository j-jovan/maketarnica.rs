import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { HomeHero } from "@/components/home-hero";
import { WorkPhoto } from "@/components/work-photo";
import { buttonVariants } from "@/components/ui/button";
import { LOCATIONS, PAYMENT, mapsHref, whatsappQuestionHref } from "@/lib/contact";
import { HOUSE_FILE_SCALE, houseEstimates } from "@/lib/kuca";
import {
  FDM_RSD_PER_GRAM,
  FINISHING_FLAT_RSD,
  FINISHING_PERCENT,
  GROUP_DISCOUNT_RATE,
  GROUP_DISCOUNT_THRESHOLD,
  RESIN_RSD_PER_ML,
  formatRsd,
} from "@/lib/quote-engine";
import { RADOVI } from "@/lib/radovi";
import { FDM_WALL_MIN_MM, SLA_MIN_MM, fmtMm } from "@/lib/razmera";
import { maxPiece } from "@/lib/stl-slicer-estimate";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "3D štampa arhitektonskih maketa",
  description:
    "FDM i SLA 3D štampa arhitektonskih maketa za studente u Beogradu. Ubacite STL i odmah vidite cenu, izrada traje 1 do 2 radna dana.",
};

const percent = (n: number) => `${Math.round(n * 100)}%`;

const materials = [
  {
    name: "PLA, PETG",
    use: "Volumeni, urbanizam, radne makete",
    wall: FDM_WALL_MIN_MM,
    price: `${FDM_RSD_PER_GRAM.pla_petg} RSD/g`,
  },
  {
    name: "TPU",
    use: "Savitljivi delovi",
    wall: FDM_WALL_MIN_MM,
    price: `${FDM_RSD_PER_GRAM.tpu} RSD/g`,
  },
  {
    name: "ABS, ASA",
    use: "Delovi koji trpe toplotu i sunce",
    wall: FDM_WALL_MIN_MM,
    price: `${FDM_RSD_PER_GRAM.abs_asa} RSD/g`,
  },
  {
    name: "Woodfill, copperfill, bronzefill, corkfill, glow in the dark",
    use: "Izgled drveta, metala ili plute, ili svetlo u mraku",
    wall: FDM_WALL_MIN_MM,
    price: `${FDM_RSD_PER_GRAM.rare_composite} RSD/g`,
  },
  {
    name: "Smola (SLA)",
    use: "Fasade, stepeništa, ograde, nameštaj",
    wall: SLA_MIN_MM,
    price: `${RESIN_RSD_PER_ML} RSD/ml`,
  },
];

const extras = [
  {
    name: "Količina",
    body: `Od ${GROUP_DISCOUNT_THRESHOLD} komada materijal je ${percent(GROUP_DISCOUNT_RATE)} jeftiniji.`,
  },
  {
    name: "Dorada za prezentaciju",
    body: `Brušenje, kitovanje i primer: ${formatRsd(FINISHING_FLAT_RSD)} i još ${percent(FINISHING_PERCENT)} na cenu materijala.`,
  },
  { name: "Hitna izrada", body: "Može i isti dan. Cena je po dogovoru." },
  {
    name: "Veličina",
    body: `Iz jednog dela štampamo do ${maxPiece("fdm")} na FDM-u i do ${maxPiece("sla")} od smole, a veće makete iz više delova. Najmanje porudžbine nema.`,
  },
];

const steps = [
  {
    title: "Ubacite STL u kalkulator",
    body: "Odmah vidite dimenzije, količinu materijala i okvirnu cenu. Fajl ostaje u vašem pregledaču.",
  },
  {
    title: "Pošaljite nam fajl",
    body: "Kalkulator popuni WhatsApp poruku ili mejl, a vi dodate razmeru, rok i STL.",
  },
  {
    title: "Potvrđujemo cenu i rok",
    body: "Pregledamo model i javimo ako nešto treba podebljati ili podeliti na delove.",
  },
  {
    title: "Preuzmete i platite",
    body: `Plaćanje: ${PAYMENT}. Avans tražimo samo za veoma velike modele. Fajlove brišemo čim završimo projekat.`,
  },
];

const container = "mx-auto max-w-7xl px-4 sm:px-8";
const heading = "text-5xl sm:text-6xl";

export default function Home() {
  const house = houseEstimates();
  const [building, street, , campus, , printing] = RADOVI;

  return (
    <main>
      <HomeHero house={house} houseFileScale={HOUSE_FILE_SCALE} />

      <figure>
        <Image
          src={building.src}
          width={building.width}
          height={building.height}
          alt={building.alt}
          className="aspect-[5/4] max-h-[62rem] w-full object-cover object-[55%_60%] sm:aspect-[8/5]"
        />
        <figcaption className={`${container} mt-3 flex flex-wrap justify-between gap-x-6 text-muted-foreground`}>
          <span>{building.caption}. Vide se slojevi štampe.</span>
          <Link href="/modeli" className="font-semibold text-primary underline underline-offset-4">
            Svi radovi
          </Link>
        </figcaption>
      </figure>

      <div className={`${container} mt-12 grid items-start gap-6 sm:grid-cols-[1.35fr_1fr] sm:gap-8`}>
        <WorkPhoto photo={street} imageClassName="sm:aspect-[27/20]" />
        <WorkPhoto photo={campus} imageClassName="sm:aspect-square" />
      </div>

      <section id="cenovnik" className={`${container} mt-24 scroll-mt-20 sm:mt-32`}>
        <h2 className={heading}>Materijali i cene</h2>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
          Plaćate materijal koji model potroši. Kuća sa vrha strane u razmeri
          1:100 košta oko {formatRsd(house[100].fdmRsd)} od PLA, a u 1:200 oko{" "}
          {formatRsd(house[200].fdmRsd)}.
        </p>
        <table className="mt-8 w-full text-left sm:text-lg">
          <thead>
            <tr className="border-b-2 border-foreground align-bottom [&_th]:py-3 [&_th]:font-semibold">
              <th scope="col">Materijal</th>
              <th scope="col" className="hidden pl-6 md:table-cell">
                Za šta je
              </th>
              <th scope="col" className="pl-4 text-right">
                Najtanji zid
              </th>
              <th scope="col" className="pl-4 text-right">
                Cena
              </th>
            </tr>
          </thead>
          <tbody>
            {materials.map((m) => (
              <tr key={m.name} className="border-b align-top [&_td]:py-3.5 [&_th]:py-3.5">
                <th scope="row" className="font-semibold">
                  {m.name}
                  <span className="block text-base font-normal text-muted-foreground md:hidden">
                    {m.use}
                  </span>
                </th>
                <td className="hidden pl-6 text-muted-foreground md:table-cell">{m.use}</td>
                <td className="pl-4 text-right whitespace-nowrap tabular-nums">{fmtMm(m.wall)} mm</td>
                <td className="pl-4 text-right font-semibold whitespace-nowrap tabular-nums">{m.price}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <dl className="mt-8 grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
          {extras.map((x) => (
            <div key={x.name}>
              <dt className="font-semibold">{x.name}</dt>
              <dd className="mt-1 text-muted-foreground">{x.body}</dd>
            </div>
          ))}
        </dl>
        <Link href="/kalkulator" className={cn(buttonVariants({ size: "lg" }), "mt-10")}>
          Izračunajte cenu svog modela
        </Link>
      </section>

      <section className="mt-24 bg-secondary sm:mt-32">
        <div className="mx-auto grid max-w-[96rem] items-center lg:grid-cols-2">
          <Image
            src={printing.src}
            width={printing.width}
            height={printing.height}
            alt={printing.alt}
            className="aspect-[4/3] size-full object-cover lg:aspect-square"
          />
          <div className="px-4 py-14 sm:px-8 lg:px-16">
            <h2 className={heading}>Boja, oslikavanje i svetlo</h2>
            <div className="mt-6 max-w-xl space-y-4 text-lg text-muted-foreground">
              <p>
                Delove štampamo u različitim bojama i spajamo ih, kao belo
                prizemlje i sive spratove na zgradi iznad.
              </p>
              <p>
                Ručno oslikavamo zone koje nose ideju projekta, a po dogovoru
                kroz maketu provodimo struju i ugrađujemo LED osvetljenje.
              </p>
              <p>
                Velike mase obično idu na FDM, a fasade i stepeništa na SLA. U
                jednoj maketi mogu da stoje oba.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className={`${container} mt-24 sm:mt-32`}>
        <h2 className={heading}>Kako ide porudžbina</h2>
        <ol className="mt-10 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title}>
              <span className="font-heading text-6xl leading-none font-extrabold text-primary" aria-hidden>
                {i + 1}
              </span>
              <h3 className="mt-3 text-lg font-semibold">{s.title}</h3>
              <p className="mt-1.5 text-muted-foreground">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className={`${container} mt-24 mb-24 grid gap-10 sm:mt-32 sm:mb-32 lg:grid-cols-[1fr_1.4fr]`}>
        <div>
          <h2 className={heading}>Preuzimanje u Beogradu</h2>
          <p className="mt-4 max-w-md text-lg text-muted-foreground">
            Termin dogovaramo porukom, praktično u bilo koje doba. Kad rok ne
            čeka, maketu šaljemo taksijem ili Glovom.
          </p>
          <a
            href={whatsappQuestionHref}
            target="_blank"
            rel="noreferrer"
            className={cn(buttonVariants({ variant: "outline", size: "lg" }), "mt-6")}
          >
            Pišite nam na WhatsApp
          </a>
        </div>
        <ul className="border-t-2 border-foreground">
          {LOCATIONS.map((l) => (
            <li
              key={l.id}
              className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b py-5"
            >
              <span>
                <span className="block font-heading text-3xl leading-none font-extrabold">{l.title}</span>
                <span className="mt-1 block text-muted-foreground">{l.address}</span>
              </span>
              <a
                href={mapsHref(l.query)}
                target="_blank"
                rel="noreferrer"
                aria-label={`Mapa: ${l.title}`}
                className="font-semibold text-primary underline underline-offset-4"
              >
                Otvorite mapu
              </a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
