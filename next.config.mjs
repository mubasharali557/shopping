// The backend (Express + MongoDB, in ../Backend) serves the API and uploaded images.
// The browser only ever talks to this site: /api/* and /media/* are proxied to the backend,
// so admin cookies stay first-party and no CORS setup is needed.
// BACKEND_URL is read when the site is built and started; default: the local backend.
const BACKEND_URL = (process.env.BACKEND_URL || "http://localhost:5000").replace(/\/$/, "");

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  async rewrites() {
    return [
      { source: "/api/:path*", destination: `${BACKEND_URL}/api/:path*` },
      { source: "/media/:path*", destination: `${BACKEND_URL}/media/:path*` },
    ];
  },
  async redirects() {
    return [
      // URLs from the previous version of the admin panel.
      { source: "/admin/add-product", destination: "/admin/products/new", permanent: true },
      { source: "/admin/edit-product/:id", destination: "/admin/products/:id", permanent: true },
      { source: "/admin/settings", destination: "/admin/account", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
