import type { Metadata } from "next";
import { Calculator } from "lucide-react";
import { InstantQuoteForm } from "@/components/instant-quote-form";

export const metadata: Metadata = {
  title: "Kalkulator | Maketarnica.rs",
  description:
    "Okvirna procena za FDM i SLA/resin 3D štampu arhitektonskih maketa iz STL fajla.",
};

export default function KalkulatorPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
      <header className="mb-12 flex flex-col gap-6 border-b border-border/80 pb-10 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <Calculator className="size-3.5" strokeWidth={2} />
            Brza procena
          </div>
          <h1 className="text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-[2.65rem]">
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Ubacite STL
            </span>{" "}
            i vidite okvirnu cenu pre slanja
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
            Testirajte FDM i SLA/resin varijantu istog modela, uporedite grame
            ili mililitre i odmah vidite jedan ukupan iznos. Idealno kada još
            odlučujete šta ide u finalnu maketu, šta se štampa u boji, a šta
            ostaje samo u renderu.
          </p>
        </div>
        <p className="max-w-xs text-sm leading-relaxed text-muted-foreground sm:text-right">
          Brojke su orijentir za planiranje. Finalnu cenu potvrđujemo posle
          pregleda fajla, razmere i realnog slicera.
        </p>
      </header>
      <InstantQuoteForm />
    </main>
  );
}
