// Natural aspect ratios for post images whose dimensions are set explicitly on
// the <img> width/height attributes. Tailwind preflight sets `height: auto`, so
// the browser computes the rendered height from those attributes; if they do
// not match the real image ratio, the image renders stretched.
const IMAGE_RATIOS: Record<string, number> = {
  "/images/kimboojang-hero.jpg": 1344 / 630,
};

export function imageDimensions(src: string, width: number) {
  const ratio = IMAGE_RATIOS[src] ?? 16 / 9;
  return { width, height: Math.round(width / ratio) };
}
