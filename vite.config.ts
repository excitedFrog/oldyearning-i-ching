import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// A relative base works at any address, including a project page on GitHub Pages.
export default defineConfig({
  base: "./",
  plugins: [react()],
  build: { assetsInlineLimit: 0 },
});
