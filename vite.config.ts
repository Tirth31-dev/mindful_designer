import { defineConfig } from "@lovable.dev/vite-tanstack-config";

const isBuild = process.argv.includes("build");

// GitHub Pages serves this repo under /mindfull_designer/ in production.
// Keep "/" for local `npm run dev` (http://localhost:8080/).
// To switch to a custom domain later, set VITE_BASE_PATH=/ (or change the fallback below to "/").
const rawBase = isBuild ? (process.env.VITE_BASE_PATH ?? "/mindfull_designer/") : "/";
const base = rawBase.endsWith("/") ? rawBase : `${rawBase}/`;
const routerBasepath = base === "/" ? "/" : base.replace(/\/+$/, "");

export default defineConfig({
  vite: {
    base,
  },
  nitro: {
    output: {
      dir: "dist",
      serverDir: "dist/server",
      publicDir: "dist/client",
    },
  },
  tanstackStart: {
    // Route TanStack Start SSR entry through src/server.ts error wrapper.
    server: { entry: "server" },
    router: {
      basepath: routerBasepath,
    },
    prerender: {
      enabled: true,
      autoSubfolderIndex: true,
      crawlLinks: false,
      failOnError: true,
    },
  },
});
