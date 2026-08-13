// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, nitro (build-only using cloudflare as a default target),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
    // Pre-render "/" into static index.html — required for static hosts like GitHub Pages.
    prerender: { enabled: true },
  },
  // Disable the nitro deploy build (Cloudflare target). For GitHub Pages we only
  // need the TanStack Start static output (dist/client + dist/server) + prerender.
  nitro: false,
  // Base path for GitHub Pages project sites: https://<user>.github.io/<repo>/
  vite: {
    base: "/whatsapp-IA-trai-ao/",
  },
});
