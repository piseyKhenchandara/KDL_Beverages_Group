import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Emit a plain HTML/CSS/JS bundle into `out/` — this is a UI-only artifact
  // with no server, no data fetching and no route handlers.
  output: "export",
  images: {
    // Static export cannot use the default image optimizer. All artwork here is
    // hand-authored local SVG, so optimization would be a no-op anyway.
    unoptimized: true,
  },
  turbopack: {
    // The parent directory (`~`) also contains a package-lock.json, which makes
    // Next infer the wrong workspace root. Pin it to this project.
    root: import.meta.dirname,
  },
};

export default nextConfig;
