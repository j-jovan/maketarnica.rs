import { sizeWarning, type SolidVolumeResult } from "@/lib/stl-slicer-estimate";

const mm = (n: number) => n.toLocaleString("sr-RS", { maximumFractionDigits: 1 });

/** Dimenzije učitanog STL-a i upozorenje za pogrešne jedinice. */
export function ModelSize({ size }: { size: SolidVolumeResult["sizeMm"] }) {
  const warning = sizeWarning(size);
  return (
    <>
      <p className="text-xs text-muted-foreground">
        Dimenzije: {size.map(mm).join(" × ")} mm
      </p>
      {warning ? (
        <p role="status" className="text-xs leading-relaxed text-amber-800">
          {warning}
        </p>
      ) : null}
    </>
  );
}
