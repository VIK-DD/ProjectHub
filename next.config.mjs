/** @type {import('next').NextConfig} */

// Sent with every response. Kept to headers that cannot break the app:
// no framing (clickjacking), no MIME sniffing, a conservative referrer and
// no access to camera, microphone or location.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Keep production builds resilient on low-memory devices: don't fail the
  // build on lint issues (type-checking still runs).
  eslint: { ignoreDuringBuilds: true },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
