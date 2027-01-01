import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  base: "./",
  plugins: [react()],
  resolve: {
    alias: {
      "@diagram-design/ir": path.resolve(root, "../../packages/ir/src/index.ts"),
      "@diagram-design/layout": path.resolve(root, "../../packages/layout/src/index.ts"),
      "@diagram-design/qa": path.resolve(root, "../../packages/qa/src/index.ts"),
      "@diagram-design/exporter/pptx": path.resolve(root, "../../packages/exporter/src/pptx.ts"),
      "@diagram-design/exporter/svg": path.resolve(root, "../../packages/exporter/src/svg.ts"),
      "@diagram-design/exporter/html": path.resolve(root, "../../packages/exporter/src/html.ts"),
      "@diagram-design/exporter/figma": path.resolve(root, "../../packages/exporter/src/figma.ts"),
      "@diagram-design/exporter/living-arch": path.resolve(root, "../../packages/exporter/src/living-arch.ts"),
      "@diagram-design/exporter/repo-arch": path.resolve(root, "../../packages/exporter/src/repo-arch.ts"),
      "@diagram-design/exporter": path.resolve(root, "../../packages/exporter/src/index.ts"),
    },
  },
  server: {
    port: 5173,
  },
  build: {
    outDir: "dist",
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/react")) return "vendor-react";
          if (id.includes("node_modules/zod")) return "vendor-zod";
          if (id.includes("node_modules/pptxgenjs") || id.includes("node_modules/jszip")) {
            return "vendor-pptx";
          }
          return undefined;
        },
      },
    },
  },
});
