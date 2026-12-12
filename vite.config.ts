import { defineConfig } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";

// https://vite.dev/config/
export default defineConfig({
  // Relative asset paths so the production build works when served from a
  // subpath (e.g. https://rapteon.github.io/medicine-calendar/).
  base: "./",
  build: {
    outDir: "build",
  },
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
});
