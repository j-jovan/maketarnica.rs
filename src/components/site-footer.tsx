import Link from "next/link";
import {
  CONTACT,
  LOCATIONS,
  instagramHref,
  mailtoHref,
  telHref,
  viberHref,
  whatsappHref,
} from "@/lib/contact";

const linkClass =
  "text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-primary hover:underline";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/80 bg-card/45">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div className="space-y-3">
          <Link href="/" className="inline-flex flex-col leading-none">
            <span className="bg-gradient-to-r from-primary via-primary to-accent bg-clip-text text-lg font-bold tracking-tight text-transparent">
              Maketarnica
            </span>
            <span className="mt-1 text-[11px] font-medium uppercase tracking-[0.35em] text-muted-foreground">
              3D štampa maketa
            </span>
          </Link>
          <p className="text-sm leading-relaxed text-muted-foreground">
            FDM i SLA štampa arhitektonskih maketa u Beogradu. Nema minimalne
            porudžbine.
          </p>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            Kontakt
          </h2>
          <ul className="mt-4 space-y-2">
            <li>
              <a href={telHref} className={linkClass}>
                {CONTACT.phoneDisplay}
              </a>
            </li>
            <li className="flex gap-3">
              <a href={whatsappHref()} target="_blank" rel="noreferrer" className={linkClass}>
                WhatsApp
              </a>
              <a href={viberHref} className={linkClass}>
                Viber
              </a>
            </li>
            <li>
              <a href={mailtoHref("Upit za maketu")} className={linkClass}>
                {CONTACT.email}
              </a>
            </li>
            <li>
              <a href={instagramHref} target="_blank" rel="noreferrer" className={linkClass}>
                @{CONTACT.instagram}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            Preuzimanje
          </h2>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            {LOCATIONS.map((l) => (
              <li key={l.id}>
                {l.title}, {l.address}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Termin dogovaramo porukom, praktično u bilo koje doba.
          </p>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            Rokovi
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Izrada traje jedan do dva radna dana. Hitna izrada je moguća i
            istog dana, javite se odmah.
          </p>
          <Link href="/kalkulator" className={`${linkClass} mt-3 inline-block font-semibold text-primary`}>
            Izračunaj okvirnu cenu
          </Link>
        </div>
      </div>
      <div className="border-t border-border/60">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-muted-foreground sm:px-6">
          © {new Date().getFullYear()} Maketarnica.rs · {CONTACT.legalName},{" "}
          {CONTACT.street}, Beograd · MB {CONTACT.mb} · PIB {CONTACT.pib}
        </p>
      </div>
    </footer>
  );
}
