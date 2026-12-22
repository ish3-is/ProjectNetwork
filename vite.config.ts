import { defineConfig } from "vite";
import { resolve } from "node:path";
export default defineConfig({
  base: "/ProjectNetwork/",
  build: {
    rollupOptions: {
      input: { main: resolve("index.html"), noc: resolve("noc/index.html") },
    },
  },
});
