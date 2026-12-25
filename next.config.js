/** @type {import('next').NextConfig} */
const nextConfig = {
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
