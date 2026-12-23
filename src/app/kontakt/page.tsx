import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import {
  CONTACT,
  LOCATIONS,
  PAYMENT,
  instagramHref,
  mailtoHref,
  mapsHref,
  telHref,
  viberHref,
  whatsappHref,
} from "@/lib/contact";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Kontakt",
  description:
    "Telefon, WhatsApp, Viber i mejl, rokovi, plaćanje i tri mesta za preuzimanje arhitektonskih maketa u Beogradu.",
};

const NOTES: Record<(typeof LOCATIONS)[number]["id"], string> = {
  vidikovac: "Preuzimanje uz dogovor termina.",
  medakovic_2: "Praktično za preuzimanje sa istočne strane grada.",
  centar: "Najbliže fakultetu, uz prethodni dogovor.",
};

const facts = [
  {
    title: "Šta da pošaljete",
    body: "STL, razmeru, broj komada, dan i sat predaje. Pomaže i render koji pokazuje šta mora da ostane čitljivo na maketi.",
  },
  {
    title: "Rokovi",
    body: "Izrada obično traje jedan do dva radna dana. Hitna može i istog dana, a cenu dogovaramo prema modelu i roku.",
  },
  {
    title: "Plaćanje",
    body: `Možete da birate: ${PAYMENT}. Za veoma velike modele tražimo avans.`,
  },
  {
    title: "Porudžbina i fajlovi",
    body: "Minimalne porudžbine nema, pišite i za jedan mali deo. Fajlove brišemo čim završimo projekat.",
  },
];

const link = "underline underline-offset-4";

export default function KontaktPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 pt-12 pb-24 sm:px-8 sm:pt-16">
      <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[1.3fr_1fr] lg:items-end">
        <div>
          <h1 className="text-6xl sm:text-7xl">Imate rok? Pošaljite fajl što pre.</h1>
          <p className="mt-5 max-w-xl text-lg text-muted-foreground">
            Odmah ćemo reći šta stiže na vreme, šta je bolje pojednostaviti i da
            li je za vaš model bolji FDM, SLA ili oba.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href={whatsappHref("Zdravo, imam pitanje za maketu.")}
              target="_blank"
              rel="noreferrer"
              className={cn(buttonVariants({ size: "lg" }))}
            >
              Pišite na WhatsApp
            </a>
            <Link
              href="/kalkulator"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
            >
              Izračunajte okvirnu cenu
            </Link>
          </div>
        </div>
        <address className="space-y-2 text-lg not-italic">
          <a
            href={telHref}
            className="block font-heading text-5xl leading-none font-extrabold whitespace-nowrap text-primary"
          >
            {CONTACT.phoneDisplay}
          </a>
          <p>
            Isti broj je na{" "}
            <a href={whatsappHref()} target="_blank" rel="noreferrer" className={link}>
              WhatsApp-u
            </a>{" "}
            i{" "}
            <a href={viberHref} className={link}>
              Viberu
            </a>
            .
          </p>
          <p>
            <a href={mailtoHref("Upit za maketu")} className={link}>
              {CONTACT.email}
            </a>
          </p>
          <p>
            <a href={instagramHref} target="_blank" rel="noreferrer" className={link}>
              @{CONTACT.instagram}
            </a>{" "}
            na Instagramu
          </p>
        </address>
      </div>

      <dl className="mt-16 grid gap-x-10 gap-y-8 border-t-2 border-foreground pt-6 sm:grid-cols-2 lg:grid-cols-4">
        {facts.map((f) => (
          <div key={f.title}>
            <dt className="text-lg font-semibold">{f.title}</dt>
            <dd className="mt-1.5 text-muted-foreground">{f.body}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-24">
        <h2 className="text-5xl sm:text-6xl">Mesta za preuzimanje</h2>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
          Termin dogovaramo porukom, praktično u bilo koje doba. Po potrebi
          maketu šaljemo taksijem ili Glovom.
        </p>
        <div className="mt-8 grid gap-x-8 gap-y-10 lg:grid-cols-3">
          {LOCATIONS.map((location) => (
            <article key={location.id}>
              <iframe
                title={`Google mapa: ${location.title}`}
                src={`https://www.google.com/maps?q=${encodeURIComponent(location.query)}&output=embed`}
                className="h-60 w-full rounded-lg border-0 bg-secondary"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <h3 className="mt-4 font-heading text-3xl leading-none font-extrabold">
                {location.title}
              </h3>
              <p className="mt-1.5 font-semibold">{location.address}</p>
              <p className="mt-1 text-muted-foreground">{NOTES[location.id]}</p>
              <a
                href={mapsHref(location.query)}
                target="_blank"
                rel="noreferrer"
                aria-label={`Google Maps: ${location.title}`}
                className="mt-2 inline-block font-semibold text-primary underline underline-offset-4"
              >
                Otvorite u Google Maps
              </a>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
