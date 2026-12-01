// Response headers for serving an uploaded file back to a browser.
//
// The stored MIME type comes from the uploader's browser and is not trusted.
// Only raster image formats, which cannot carry script, are shown inline;
// everything else (SVG, HTML, PDF, ...) is forced to download as an opaque
// octet stream. nosniff stops the browser second-guessing that type, and the
// sandbox CSP blocks script even if a file were ever rendered in this origin.
export const INLINE_IMAGE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
  "image/avif",
]);

export function attachmentHeaders(mimeType: string, filename: string): Record<string, string> {
  const type = mimeType.trim().toLowerCase().split(";")[0];
  const inline = INLINE_IMAGE_TYPES.has(type);
  // RFC 6266: an ASCII fallback plus the exact UTF-8 name.
  const ascii = filename.replace(/[^\x20-\x7e]|["\\]/g, "_").slice(0, 200) || "file";
  return {
    "Content-Type": inline ? type : "application/octet-stream",
    "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "default-src 'none'; sandbox",
    "Cache-Control": "private, max-age=3600",
  };
}
