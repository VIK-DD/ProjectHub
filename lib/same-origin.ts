// A request is same-origin when it carries no Origin header (same-origin GETs
// and some same-origin fetches omit it) or its Origin host matches Host.
// Browsers always send Origin on cross-site POSTs, so this blocks CSRF on
// state-changing route handlers that rely on the session cookie.
export function isSameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}
