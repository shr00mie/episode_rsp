import {defineConfig} from "vitest/config";

export default defineConfig({
  root: ".",
  build: {
    outDir: "dist",
    emptyOutDir: true,
    lib: {
      entry: "src/episode-amp-card.ts",
      formats: ["es"],
      fileName: () => "episode-amp-card.js",
    },
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
      },
    },
  },
  server: {
    port: 5173,
    open: false,
  },
  test: {
    environment: "node",
  },
});
