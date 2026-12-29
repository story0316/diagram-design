import { defineConfig } from "vitest/config";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "@diagram-design/ir": path.resolve(root, "packages/ir/src/index.ts"),
      "@diagram-design/layout": path.resolve(root, "packages/layout/src/index.ts"),
      "@diagram-design/qa": path.resolve(root, "packages/qa/src/index.ts"),
      "@diagram-design/exporter": path.resolve(root, "packages/exporter/src/index.ts"),
      "@diagram-design/mcp-server": path.resolve(root, "packages/mcp-server/src/index.ts"),
    },
  },
  test: {
    include: [
      "packages/*/src/__tests__/**/*.test.ts",
      "apps/*/src/__tests__/**/*.test.ts",
    ],
    environment: "node",
    globals: false,
  },
});
