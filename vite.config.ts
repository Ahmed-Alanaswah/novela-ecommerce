import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

const src = (dir: string) => path.resolve(__dirname, "src", dir);


// https://vitejs.dev/config/
export default defineConfig({
  server: {
    // Pages and the mock API are lazy-loaded. Pre-transforming them at start-up lets Vite
    // find their dependencies early, instead of re-optimising (and reloading the page) on
    // the first visit to each route after a fresh install.
    warmup: { clientFiles: ["./src/main.tsx", "./src/pages/*.tsx", "./src/mocks/browser.ts"] },
  },
  resolve: {
    alias: {
      "@api": src("api"),
      "@components": src("components"),
      "@config": src("config"),
      "@hooks": src("hooks"),
      "@layoutes": src("layoutes"),
      "@lib": src("lib"),
      "@i18n": src("i18n"),
      "@theme": src("theme"),
      "@mocks": src("mocks"),
      "@pages": src("pages"),
      "@routes": src("routes"),
      "@store": src("store"),
      "@styles": src("styles"),
      "@test": src("test"),
      "@types": src("types"),
      "@utils": src("utils"),
      "@validations": src("validations"),
    },
  },
  plugins: [react(), tailwindcss()],
});
