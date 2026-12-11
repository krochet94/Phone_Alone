import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // All suites share one set of emulators, so run files one at a time.
    fileParallelism: false,
    testTimeout: 20000,
    hookTimeout: 30000,
  },
});
