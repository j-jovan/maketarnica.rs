import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail, MapPin, MessageCircle } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { CONTACT, mailtoHref, telHref, viberHref, whatsappHref } from "@/lib/contact";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Kontakt",
  description:
    "Kontakt za procenu, rokove i preuzimanje arhitektonskih maketa u Beogradu.",
};

const locations = [
  {
    title: "Vidikovac",
    address: "Kneza Višeslava 88",
    note: "Preuzimanje uz dogovor termina.",
    href: "https://www.google.com/maps/search/?api=1&query=Kneza%20Vi%C5%A1eslava%2088%2C%20Beograd",
    embed:
      "https://www.google.com/maps?q=Kneza%20Vi%C5%A1eslava%2088%2C%20Beograd&output=embed",
  },
  {
    title: "Medaković 2",
    address: "Radovana Simića Cige, kod Maxija",
    note: "Praktično za preuzimanje sa istočne strane grada.",
    href: "https://www.google.com/maps/search/?api=1&query=Radovana%20Simi%C4%87a%20Cige%20Maxi%2C%20Beograd",
    embed:
      "https://www.google.com/maps?q=Radovana%20Simi%C4%87a%20Cige%20Maxi%2C%20Beograd&output=embed",
  },
  {
    title: "Centar grada",
    address: "Studentski trg",
    note: "Najbliže fakultetu, uz prethodni dogovor.",
    href: "https://www.google.com/maps/search/?api=1&query=Studentski%20trg%2C%20Beograd",
    embed:
      "https://www.google.com/maps?q=Studentski%20trg%2C%20Beograd&output=embed",
  },
] as const;

export default function KontaktPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <div className="mb-10 max-w-2xl space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          <Mail className="size-3.5" strokeWidth={2} />
          Kontakt i rokovi
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Imate rok? Pošaljite fajl pre nego što postane kasno.
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          Najbrže krećemo kada pošaljete STL, željenu razmeru, rok predaje i
          informaciju da li je maketa za radnu proveru ili finalnu prezentaciju.
          Preuzimanje je moguće na tri lokacije uz dogovor, a po potrebi šaljemo
          i taksijem ili Glovom. Minimalne porudžbine nema, pišite i za jedan
          mali deo.
        </p>
        <div className="flex flex-wrap gap-3">
          <a
            href={whatsappHref("Zdravo, imam pitanje za maketu.")}
            target="_blank"
            rel="noreferrer"
            className={cn(
              buttonVariants({ size: "lg" }),
              "rounded-full px-8 shadow-md shadow-primary/20",
            )}
          >
            Piši na WhatsApp
          </a>
          <Link
            href="/kalkulator"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "rounded-full border-primary/25 px-8",
            )}
          >
            Prvo izračunaj okvirnu cenu
          </Link>
        </div>
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        <div className="flex gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <MapPin className="size-5" strokeWidth={1.75} />
          </div>
          <div>
            <h2 className="font-semibold text-foreground">Lokacije</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Vidikovac (Kneza Višeslava 88), Medaković 2 (Radovana Simića
              Cige kod Maxija) i centar grada (Studentski trg). Termin
              dogovaramo porukom, praktično u bilo koje doba.
            </p>
          </div>
        </div>
        <div className="flex gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent/25 text-accent-foreground">
            <MessageCircle className="size-5" strokeWidth={1.75} />
          </div>
          <div>
            <h2 className="font-semibold text-foreground">Poruka ili mejl</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              <a
                href={telHref}
                className="font-semibold text-primary underline-offset-4 hover:underline"
              >
                {CONTACT.phoneDisplay}
              </a>{" "}
              (
              <a
                href={whatsappHref()}
                target="_blank"
                rel="noreferrer"
                className="text-primary underline-offset-4 hover:underline"
              >
                WhatsApp
              </a>
              ,{" "}
              <a
                href={viberHref}
                className="text-primary underline-offset-4 hover:underline"
              >
                Viber
              </a>
              )
              <br />
              <a
                href={mailtoHref("Upit za maketu")}
                className="font-semibold text-primary underline-offset-4 hover:underline"
              >
                {CONTACT.email}
              </a>
              <br />
              Pošaljite STL, razmeru, broj komada i screenshot ili render koji
              pokazuje šta treba da ostane čitljivo. Tako odmah znamo da li je
              bolje FDM, SLA/resin ili kombinacija.
            </p>
          </div>
        </div>
        <div className="flex gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
            <Clock className="size-5" strokeWidth={1.75} />
          </div>
          <div>
            <h2 className="font-semibold text-foreground">Hitni rokovi</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Izrada obično traje jedan do dva radna dana, a hitna može i istog
              dana. Napišite tačan dan i sat predaje, pa ćemo odmah reći šta
              stiže na vreme i šta je bolje pojednostaviti.
            </p>
          </div>
        </div>
      </div>

      <section className="mt-12">
        <div className="mb-6 max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Google Maps lokacije
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Lokaciju biramo posle potvrde fajla i termina, da maketa ne stoji
            nepotrebno u transportu.
          </p>
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          {locations.map((location) => (
            <article
              key={location.title}
              className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
            >
              <iframe
                title={`Google mapa - ${location.title}`}
                src={location.embed}
                className="h-48 w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div className="p-5">
                <h3 className="font-semibold text-foreground">{location.title}</h3>
                <p className="mt-1 text-sm font-medium text-primary">
                  {location.address}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {location.note}
                </p>
                <a
                  href={location.href}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex text-sm font-semibold text-primary underline-offset-4 hover:underline"
                >
                  Otvori u Google Maps
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
