import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    // Route TanStack Start SSR entry through src/server.ts error wrapper.
    server: { entry: "server" },
  },
});
