/**
 * Serve Cloudinary uploads resized and in the best format/quality for the
 * visitor's browser (WebP/AVIF, auto quality). Photos uploaded from phones are
 * often 1–3 MB; this typically cuts them by ~80% with no visible difference.
 *
 * - `width` is the largest size the image will be shown at (CSS px × ~2 for retina).
 * - `c_limit` never upscales small images.
 * - Non-Cloudinary URLs (local /public files) are returned unchanged.
 */
export const optimizeImage = (url: string | undefined, width: number): string => {
  if (!url) return '';
  const marker = '/image/upload/';
  if (!url.includes('res.cloudinary.com') || !url.includes(marker)) return url;

  // Skip if a transformation is already present right after /upload/
  const after = url.split(marker)[1] ?? '';
  if (/^(f_|q_|w_|c_)/.test(after)) return url;

  return url.replace(marker, `${marker}f_auto,q_auto,c_limit,w_${width}/`);
};
