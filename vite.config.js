import { cpSync } from "node:fs";
import { resolve, relative, sep } from "node:path";
import { publishWallE } from "./src/data/publication.js";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  build: { copyPublicDir: publishWallE },
  plugins: [react(), !publishWallE && {
    name: "portfolio-public-assets",
    apply: "build",
    writeBundle({ dir }) {
      // Only the two photos are public while the project is in progress.
      const root = resolve("public");
      cpSync(root, dir, {
        recursive: true,
        filter(file) {
          const path = relative(root, file).split(sep).join("/");
          return !path.startsWith("walle/") || ["walle/atelier.jpg", "walle/chenille.jpg"].includes(path);
        },
      });
    },
  }],
  server: {
    host: "0.0.0.0",
    port: 5173,
  },
});
