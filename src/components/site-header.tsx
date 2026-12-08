import Link from "next/link";

const links = [
  { href: "/", label: "Početna" },
  { href: "/modeli", label: "Modeli" },
  { href: "/kalkulator", label: "Kalkulator" },
  { href: "/uputstvo", label: "Uputstvo" },
  { href: "/kontakt", label: "Kontakt" },
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/75 shadow-sm backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 pt-2 sm:h-16 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-6 sm:pt-0">
        <Link href="/" className="group flex w-fit flex-col leading-none">
          <span className="bg-gradient-to-r from-primary via-primary to-accent bg-clip-text text-[1.1rem] font-bold tracking-tight text-transparent sm:text-[1.2375rem]">
            Maketarnica
          </span>
          <span className="text-[11px] font-medium uppercase tracking-[0.35em] text-muted-foreground">
            3D štampa maketa
          </span>
        </Link>
        <nav className="-mx-4 flex items-center overflow-x-auto px-2 pb-1.5 sm:mx-0 sm:justify-end sm:gap-x-2 sm:px-0 sm:pb-0">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="shrink-0 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-secondary-foreground sm:text-sm sm:px-4"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
