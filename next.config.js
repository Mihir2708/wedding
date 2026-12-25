/** @type {import('next').NextConfig} */
const nextConfig = {
  // Baked 3D files carry a version in their address, so they never go stale.
  async headers() {
    return [{ source: "/models/:file*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }];
  },
  // Tailwind CSS v4 runs through its Turbopack loader (no PostCSS config needed).
  turbopack: {
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
      },
    },
  },
};

module.exports = nextConfig;
