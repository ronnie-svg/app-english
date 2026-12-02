import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

// Two build targets from one codebase:
// - default ("web"): normal multi-file build in dist/ for Vercel/Netlify.
// - "artifact": one self-contained dist-artifact/index.html (JS + CSS inlined)
//   that can be published as a Claude artifact.
export default defineConfig(({ mode }) => {
  const artifact = mode === "artifact";
  return {
    base: "./",
    plugins: artifact ? [viteSingleFile()] : [],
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
