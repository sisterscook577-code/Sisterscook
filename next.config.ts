import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Affichée par /api/sante pour vérifier qu’un nouveau déploiement est en ligne.
  env: { DATE_CONSTRUCTION: new Date().toISOString() },
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Photos des recettes hébergées sur Unsplash (à remplacer par vos propres photos dans /public/recettes)
    remotePatterns: [new URL("https://images.unsplash.com/**")],
  },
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
