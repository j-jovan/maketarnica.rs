"use client";

import { useEffect } from "react";

const STORAGE_KEY = "maketarnica-css-recovery-reload";

/** Da li su naši :root tokeni stvarno aktivni (ne „gol“ HTML bez globals.css). */
function appStylesIntact(): boolean {
  try {
    const root = getComputedStyle(document.documentElement);
    const primary = root.getPropertyValue("--primary").trim();
    const background = root.getPropertyValue("--background").trim();
    return (
      primary.includes("oklch") &&
      primary.length >= 8 &&
      background.includes("oklch") &&
      background.length >= 8
    );
  } catch {
    return true;
  }
}

function clearRecoveryFlag() {
  try {
    if (appStylesIntact()) sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

function scheduleRecover(reason: string) {
  if (appStylesIntact()) return;

  try {
    if (sessionStorage.getItem(STORAGE_KEY)) return;
    sessionStorage.setItem(STORAGE_KEY, "1");
  } catch {
    return;
  }

  if (process.env.NODE_ENV === "development") {
    console.warn(`[Maketarnica] CSS/theme izgleda neispravan (${reason}) — reload stranice.`);
  }
  window.location.reload();
}

/**
 * 1) Greška na linku ka Next CSS-u.
 * 2) Povratak na tab / fokus prozora — HMR ponekad ostavi stranicu bez stilova bez error događaja.
 * 3) U dev modu periodična provera (HMR 404 na starom chunk-u).
 */
export function StylesheetRecovery() {
  useEffect(() => {
    const verify = (reason: string) => {
      const delay = reason === "periodic" ? 100 : 450;
      window.setTimeout(() => {
        if (!appStylesIntact()) scheduleRecover(reason);
        else clearRecoveryFlag();
      }, delay);
    };

    const onErrorCapture = (event: Event) => {
      const target = event.target;
      if (!(target instanceof HTMLLinkElement)) return;
      if (target.rel !== "stylesheet") return;
      const href = target.getAttribute("href") ?? "";
      if (!href.includes("_next")) return;
      verify("stylesheet error");
    };

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        verify("tab visible");
      }
    };

    const onFocus = () => verify("window focus");

    clearRecoveryFlag();
    const bootTimer = window.setTimeout(clearRecoveryFlag, 400);

    document.addEventListener("error", onErrorCapture, true);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("focus", onFocus);

    const devMs = process.env.NODE_ENV === "development" ? 22_000 : 90_000;
    const intervalId = window.setInterval(() => verify("periodic"), devMs);

    return () => {
      document.removeEventListener("error", onErrorCapture, true);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("focus", onFocus);
      window.clearTimeout(bootTimer);
      window.clearInterval(intervalId);
    };
  }, []);

  return null;
}
