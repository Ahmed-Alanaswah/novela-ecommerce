import { defineConfig, mergeConfig } from "vitest/config";
import viteConfig from "./vite.config";

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: "jsdom",
      setupFiles: ["./src/test/setup.ts"],
      include: ["src/**/*.test.{ts,tsx}"],
      restoreMocks: true,
      testTimeout: 15_000,
      // Node >= 25 ships its own (file-backed) global localStorage, which shadows
      // jsdom's implementation and is undefined without --localstorage-file.
      execArgv: ["--no-experimental-webstorage"],
    },
  })
);
