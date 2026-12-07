import { defineConfig } from "vite";
import { resolve } from "node:path";
import { cpSync, mkdirSync } from "node:fs";
export default defineConfig(({ command }) => ({
  base: command === "build" ? "/portfolio/" : "/",
  build: {
    rollupOptions: {
      input: {
        home: resolve("index.html"),
        case: resolve("liquid-death.html"),
        prototype: resolve("prototype-3.html"),
        credits: resolve("credits.html"),
      },
    },
  },
  plugins: [
    {
      name: "portfolio-originals",
      closeBundle() {
        mkdirSync("dist/assets", { recursive: true });
        cpSync("assets", "dist/assets", {
          recursive: true,
          filter: (path) =>
            !(path.includes("textures/") && path.endsWith(".jpg")),
        });
      },
    },
  ],
}));
