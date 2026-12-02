import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";
import { VitePWA } from "vite-plugin-pwa";

// Two build targets from one codebase:
// - default ("web"): normal multi-file build in dist/ for Vercel/Netlify, installable
//   as an app (PWA) and playable offline.
// - "artifact": one self-contained dist-artifact/index.html (JS, CSS and fonts inlined)
//   that can be published as a Claude artifact.
export default defineConfig(({ mode }) => {
  const artifact = mode === "artifact";
  const pwa = VitePWA({
    registerType: "autoUpdate",
    includeAssets: ["icons/apple-touch-icon.png"],
    manifest: {
      name: "Txinparta English",
      short_name: "Txinparta",
      description: "English games for kids, from A1 to C2.",
      lang: "en",
      start_url: "./",
      scope: "./",
      display: "standalone",
      orientation: "portrait",
      background_color: "#ffcf33",
      theme_color: "#ffcf33",
      icons: [
        { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" },
        { src: "icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      ],
    },
    workbox: {
      globPatterns: ["**/*.{js,css,html,woff2,png,svg}"],
    },
  });

  return {
    base: "./",
    publicDir: artifact ? false : "public",
    plugins: artifact ? [viteSingleFile()] : [pwa],
    build: {
      outDir: artifact ? "dist-artifact" : "dist",
      emptyOutDir: true,
      target: "es2020",
      // The artifact must be one file: inline fonts and other assets too.
      assetsInlineLimit: artifact ? 100_000_000 : 4096,
    },
    test: {
      environment: "node",
      include: ["tests/**/*.test.js"],
    },
  };
});
