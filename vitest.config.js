import { defineConfig } from "vitest/config";
export default defineConfig({
  oxc: { jsx: { runtime: "automatic" } },
  test: {
    environment: "jsdom",
    include: ["tests/**/*.spec.{js,jsx}"],
    setupFiles: ["./tests/setup.js"],
    testTimeout: 10000,
  },
});
