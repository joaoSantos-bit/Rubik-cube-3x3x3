import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.js"],
    coverage: {
      provider: "v8",
      include: ["js/src/**/*.js"],
      reporter: ["text", "html"],
    },
  },
});
