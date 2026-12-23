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

const linkClass = "underline-offset-4 hover:underline";
const headingClass = "font-sans text-base leading-normal font-semibold";

export function SiteFooter() {
  return (
    <footer className="bg-mat-deep text-primary-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
        <div>
          <p className="font-heading text-3xl leading-none font-extrabold">Maketarnica</p>
          <p className="mt-3 max-w-xs text-primary-foreground/80">
            FDM i SLA štampa arhitektonskih maketa u Beogradu. Nema minimalne
            porudžbine.
          </p>
        </div>

        <div>
          <h2 className={headingClass}>Kontakt</h2>
          <ul className="mt-3 space-y-2 text-primary-foreground/80">
            <li>
              <a href={telHref} className={linkClass}>
                {CONTACT.phoneDisplay}
              </a>
            </li>
            <li className="flex gap-4">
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
          <h2 className={headingClass}>Preuzimanje</h2>
          <ul className="mt-3 space-y-2 text-primary-foreground/80">
            {LOCATIONS.map((l) => (
              <li key={l.id}>
                {l.title}, {l.address}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className={headingClass}>Rokovi</h2>
          <p className="mt-3 text-primary-foreground/80">
            Izrada traje jedan do dva radna dana. Hitna izrada je moguća i istog
            dana, po dogovorenoj ceni.
          </p>
          <Link
            href="/kalkulator"
            className="mt-3 inline-block font-semibold underline underline-offset-4"
          >
            Izračunajte okvirnu cenu
          </Link>
        </div>
      </div>
      <div className="border-t border-mat-line/30">
        <p className="mx-auto max-w-7xl px-4 pt-5 pb-24 text-sm text-primary-foreground/70 sm:px-8 sm:pb-5">
          © {new Date().getFullYear()} {CONTACT.legalName}, {CONTACT.street}, Beograd. MB{" "}
          {CONTACT.mb}, PIB {CONTACT.pib}.
        </p>
      </div>
    </footer>
  );
}
