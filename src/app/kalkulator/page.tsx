import type { Metadata } from "next";
import { InstantQuoteForm } from "@/components/instant-quote-form";

export const metadata: Metadata = {
  title: "Kalkulator",
  description:
    "Okvirna cena FDM i SLA 3D štampe arhitektonske makete iz STL fajla. Fajl ostaje u vašem pregledaču.",
};

export default function KalkulatorPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 pt-12 pb-24 sm:px-8 sm:pt-16">
      <header className="mb-12 max-w-3xl">
        <h1 className="text-6xl sm:text-7xl">Ubacite STL i vidite okvirnu cenu</h1>
        <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
          Isti model probajte u oba polja da uporedite FDM i SLA. Konačnu cenu
          potvrđujemo kad pregledamo fajl i razmeru.
        </p>
      </header>
      <InstantQuoteForm />
    </main>
  );
}
