import Image from "next/image";
import type { RADOVI } from "@/lib/radovi";

/** Jedna fotka rada sa potpisom, u stilu kartica na sajtu. */
export function WorkPhoto({ photo }: { photo: (typeof RADOVI)[number] }) {
  return (
    <figure className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <Image
        src={photo.src}
        width={photo.width}
        height={photo.height}
        alt={photo.alt}
        sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
        className="aspect-[4/3] w-full object-cover"
      />
      <figcaption className="px-4 py-3 text-sm font-medium text-foreground">
        {photo.caption}
      </figcaption>
    </figure>
  );
}
