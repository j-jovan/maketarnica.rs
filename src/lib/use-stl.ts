"use client";

import { useCallback, useEffect, useState } from "react";
import type { BufferGeometry } from "three";

export type StlModel = { file: File; geometry: BufferGeometry };
export type Process = "fdm" | "sla";

/** Fajl koji početna predaje kalkulatoru; živi samo dok je stranica otvorena. */
let handoff: { file: File; process: Process } | null = null;

export function handOffStl(file: File, process: Process) {
  handoff = { file, process };
}

/** three se učitava tek kad zatreba, da početna ne čeka na njega. */
export const stlLoader = async () =>
  new (await import("three/examples/jsm/loaders/STLLoader.js")).STLLoader();

async function readStl(file: File): Promise<BufferGeometry> {
  const geometry = (await stlLoader()).parse(await file.arrayBuffer());
  if (!geometry.attributes.position?.count) throw new Error("prazan STL");
  return geometry;
}

/**
 * Učitavanje STL-a u pregledaču, klikom ili prevlačenjem.
 * onModel mora da bude stabilan (useCallback); null znači da stari model više ne važi.
 */
export function useStl(onModel: (model: StlModel | null) => void | Promise<void>, process?: Process) {
  const [busy, setBusy] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const read = useCallback(
    async (file: File | undefined) => {
      if (!file) return;
      setError(null);
      if (!file.name.toLowerCase().endsWith(".stl")) {
        onModel(null);
        setError("Ovo nije STL. Izvezite model kao .stl i ubacite ga ponovo.");
        return;
      }
      setBusy(true);
      try {
        await onModel({ file, geometry: await readStl(file) });
      } catch {
        onModel(null);
        setError("Fajl ne može da se pročita. Izvezite STL ponovo i proverite da li se otvara u sliceru.");
      } finally {
        setBusy(false);
      }
    },
    [onModel],
  );

  useEffect(() => {
    if (!process || handoff?.process !== process) return;
    const { file } = handoff;
    handoff = null;
    void read(file);
  }, [process, read]);

  return {
    busy,
    dragOver,
    error,
    inputProps: {
      type: "file",
      accept: ".stl,.STL,model/stl",
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = "";
        void read(file);
      },
    },
    dropProps: {
      onDragOver: (e: React.DragEvent) => {
        e.preventDefault();
        setDragOver(true);
      },
      onDragLeave: (e: React.DragEvent) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragOver(false);
      },
      onDrop: (e: React.DragEvent) => {
        e.preventDefault();
        setDragOver(false);
        void read(e.dataTransfer.files?.[0]);
      },
    },
  };
}
