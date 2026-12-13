// Vitest configuration: jsdom environment, the "@/" path alias, and Testing Library matchers.
// Author: ChamathDilshanC | Created: 2026-12-10 | Last Modified: 2026-12-10
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    css: false,
  },
});
