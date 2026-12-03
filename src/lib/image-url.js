// Delivery URL for a stored Cloudinary image at a given width, with automatic
// format (WebP/AVIF) and quality. Keep widths to a small fixed set
// (80, 160, 400, 800, 1600) so Cloudinary creates and caches few variants.
export function imageUrl(url, width) {
  if (!url?.includes("/image/upload/")) return url;
  return url.replace(
    "/image/upload/",
    `/image/upload/f_auto,q_auto,c_limit,w_${width}/`,
  );
}
