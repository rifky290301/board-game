import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // During development only: the badge would cover a card in its usual corner.
  devIndicators: { position: "bottom-right" },
  // The monorepo root, so that the build includes the shared package.
  outputFileTracingRoot: path.join(import.meta.dirname, "../.."),
  // Compiles the shared TypeScript package, which is used without a build step.
  transpilePackages: ["@kj/game"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
