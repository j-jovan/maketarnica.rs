"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";
import dynamic from "next/dynamic";

function HeroFallback() {
  return (
    <div className="relative flex h-[min(52vh,440px)] w-full items-center justify-center rounded-2xl border border-dashed border-primary/30 bg-gradient-to-br from-muted/40 to-primary/10 p-6 text-center text-sm leading-relaxed text-muted-foreground">
      3D prikaz se nije mogao učitati u ovom pregledaču (npr. WebGL). Ostatak sajta radi
      normalno — kalkulator i navigacija su dostupni.
    </div>
  );
}

class HeroErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[Maketarnica hero]", error.message, info.componentStack);
  }

  render() {
    if (this.state.hasError) return <HeroFallback />;
    return this.props.children;
  }
}

const HeroWireframe = dynamic(
  () =>
    import("@/components/hero-wireframe").then((m) => ({
      default: m.HeroWireframe,
    })),
  {
    ssr: false,
    loading: () => (
      <div className="relative h-[min(52vh,440px)] w-full animate-pulse rounded-2xl border border-primary/20 bg-gradient-to-br from-muted/80 to-primary/5" />
    ),
  },
);

export function HomeHeroCanvas() {
  return (
    <HeroErrorBoundary>
      <HeroWireframe />
    </HeroErrorBoundary>
  );
}
