import Image from "next/image";
import type { RADOVI } from "@/lib/radovi";
import { cn } from "@/lib/utils";

/** Jedna fotka rada sa potpisom ispod. */
export function WorkPhoto({
  photo,
  className,
  imageClassName,
}: {
  photo: (typeof RADOVI)[number];
  className?: string;
  imageClassName?: string;
}) {
  return (
    <figure className={className}>
      <Image
        src={photo.src}
        width={photo.width}
        height={photo.height}
        alt={photo.alt}
        className={cn("w-full object-cover", imageClassName)}
      />
      <figcaption className="mt-2.5 text-muted-foreground">{photo.caption}</figcaption>
    </figure>
  );
}
