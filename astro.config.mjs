import { defineConfig } from "astro/config";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";
import { games } from "./src/shared/config/games.ts";

// Resolve aliases the same way tsconfig.json declares them (kept in sync manually —
// see the note in tsconfig.json). Astro/Vite does not read tsconfig "paths" automatically.
const resolvePath = (p) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  // TODO: confirm final production domain, must match shared/config/site.ts `url`
  site: "https://mythicwordsearch.com",
  output: "static",

  integrations: [
    sitemap({
      // Registry-driven exclusion per architecture-multigame-structure.md §3.5:
      // any game not "live" (and /profile, which is user-specific/noindex) is excluded here,
      // not maintained by hand as new games/routes are added.
      filter: (page) => {
        if (page.includes("/profile")) return false;
        for (const game of games) {
          if (game.status !== "live" && page.includes(`/${game.slug}/`)) {
            return false;
          }
        }
        return true;
      },
    }),
  ],

  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        "@shared": resolvePath("./src/shared"),
        "@games": resolvePath("./src/games"),
        "@word-search": resolvePath("./src/games/word-search"),
      },
    },
  },
});