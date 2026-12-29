import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@diagram-design/ir": path.resolve(root, "../../packages/ir/src/index.ts"),
      "@diagram-design/layout": path.resolve(root, "../../packages/layout/src/index.ts"),
      "@diagram-design/qa": path.resolve(root, "../../packages/qa/src/index.ts"),
      "@diagram-design/exporter": path.resolve(root, "../../packages/exporter/src/index.ts"),
    },
  },
  server: {
    port: 5173,
  },
  build: {
    outDir: "dist",
    sourcemap: false,
  },
});
