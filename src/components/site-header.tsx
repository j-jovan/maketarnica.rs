import Link from "next/link";

const links = [
  { href: "/modeli", label: "Radovi" },
  { href: "/kalkulator", label: "Cena" },
  { href: "/uputstvo", label: "Uputstvo" },
  { href: "/kontakt", label: "Kontakt" },
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-mat-line/30 bg-mat-deep text-primary-foreground">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-2 px-4 sm:px-8">
        <Link
          href="/"
          className="py-2.5 font-heading text-[1.65rem] leading-none font-extrabold sm:text-3xl"
        >
          Maketarnica
        </Link>
        <nav aria-label="Glavni meni" className="-mx-1.5 flex sm:gap-3">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="px-1.5 py-3.5 text-sm font-medium text-primary-foreground/85 underline-offset-8 hover:text-primary-foreground hover:underline sm:px-3 sm:text-base"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
