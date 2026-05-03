import Link from "next/link";

const links = [
  { href: "/", label: "Početna stranica" },
  { href: "/modeli", label: "Modeli" },
  { href: "/kalkulator", label: "Kalkulator" },
  { href: "/uputstvo", label: "Uputstvo" },
  { href: "/kontakt", label: "Kontakt" },
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/75 shadow-sm backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
        <Link href="/" className="group flex flex-col leading-none">
          <span className="bg-gradient-to-r from-primary via-primary to-accent bg-clip-text text-[1.1rem] font-bold tracking-tight text-transparent sm:text-[1.2375rem]">
            Maketarnica
          </span>
          <span className="text-[11px] font-medium uppercase tracking-[0.35em] text-muted-foreground">
            3D štampa maketa
          </span>
        </Link>
        <nav className="flex flex-wrap items-center justify-end gap-x-1 gap-y-2 sm:gap-x-2">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-full px-3 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-secondary-foreground sm:text-sm sm:px-4"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
