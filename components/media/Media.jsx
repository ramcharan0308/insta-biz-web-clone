import Image from "next/image";

/**
 * next/image wrapper for our media records. Uses the stored focal point,
 * dominant colour and blur placeholder so photos never pop in on a blank box.
 * layout="fill" covers the parent, layout="natural" keeps the photo's ratio.
 */
export default function Media({
  media,
  sizes,
  alt,
  className,
  preload,
  eager,
  quality = 75,
  layout = "fill",
  style,
}) {
  const shared = {
    src: media.url,
    alt: alt ?? media.alt,
    sizes,
    quality,
    preload,
    loading: preload || eager ? "eager" : "lazy",
    fetchPriority: preload ? "high" : undefined,
    placeholder: media.blurDataUrl ?? "empty",
    className,
  };

  if (layout === "natural") {
    return (
      <Image
        {...shared}
        width={media.width}
        height={media.height}
        style={{ width: "100%", height: "auto", backgroundColor: media.color, ...style }}
      />
    );
  }

  const focus = `${(media.focalX * 100).toFixed(1)}% ${(media.focalY * 100).toFixed(1)}%`;

  return (
    <Image
      {...shared}
      fill
      style={{ objectFit: "cover", objectPosition: focus, backgroundColor: media.color, ...style }}
    />
  );
}
