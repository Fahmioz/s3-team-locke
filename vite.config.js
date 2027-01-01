import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    // Lab 10: Workbox writes dist/sw.js and the manifest from this config.
    VitePWA({
      registerType: "prompt", // a new version waits for the user's Reload
      manifest: {
        name: "CampusEats: Mahallah Food Pre-order",
        short_name: "CampusEats",
        description: "Pre-order food from IIUM mahallah cafeterias.",
        start_url: "/",
        scope: "/",
        display: "standalone",
        theme_color: "#00685e",
        background_color: "#f7f8fa",
        icons: [
          {
            src: "/icons/pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "/icons/pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
          {
            src: "/icons/maskable-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
        shortcuts: [
          { name: "My orders", short_name: "Orders", url: "/orders" },
          // Week 9 digit-1 step (2414551): long-press icon -> 404 Kafe, Drinks filtered.
          {
            name: "Drinks at 404 Kafe",
            short_name: "Drinks",
            url: "/vendor/2414551-kafe-404?cat=Drinks",
          },
        ],
      },
      workbox: {
        // Precache every built file, including the lazy pages.
        globPatterns: ["**/*.{js,css,html,svg,png,webmanifest}"],
        // Any page URL opens offline from index.html...
        navigateFallback: "/index.html",
        // ...except /__/auth/ (Google sign-in needs the network).
        navigateFallbackDenylist: [/^\/__\//],
        // Each urlPattern is copied into sw.js as text: write it in full.
        runtimeCaching: [
          // Feature: Ratings and reviews · owner 2411601
          // A: my feature's data file. Show the saved copy at once,
          // update it in the background (Guide B1 Option A).
          {
            urlPattern: ({ url }) =>
              url.pathname === "/data/ratings-and-reviews.json",
            handler: "StaleWhileRevalidate",
            options: { cacheName: "ratings-and-reviews-data" },
          },

          // Feature: Favourites · owner 2413839
          // Cache the favourites config over HTTP. A .json pathname is never
          // matched by the generic image routes, so this is not shadowed
          // (Guide B1 Option A, same shape as queue-estimator-data).
          {
            urlPattern: ({ url }) => url.pathname === "/data/favourites.json",
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "favourites-data",
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 7 },
            },
          },

          // Feature: Category filter · owner 2414551
          // ── Feature: Category filter · owner 2414551 ──
          // A: my feature's data file (404 Kafe category list). Show the saved
          // copy at once, update it in the background (Guide B1 Option A).
          {
            urlPattern: ({ url }) =>
              url.pathname === "/data/category-filter.json",
            handler: "StaleWhileRevalidate",
            options: { cacheName: "category-filter-data" },
          },
          // Feature: Queue Estimator · owner 2415935
          // Cache the preparation time for offline use using StaleWhileRevalidate.
          {
            urlPattern: ({ url }) =>
              url.pathname === "/data/queue-estimator.json",
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "queue-estimator-data",
            },
          },
          // ── Feature: Promotions · owner 2410493 ──
          // A: my feature's data file (promo tips). Show the saved copy at once,
          // update it in the background.
          {
            urlPattern: ({ url }) => url.pathname === "/data/promos.json",
            handler: "StaleWhileRevalidate",
            options: { cacheName: "promos-data" },
          },
          // ── App: menu photos (links to other sites) · Setup lead 2414551 ──
          // Kept last on purpose: member routes come first (first match wins),
          // so this generic image route never shadows their *-data routes.
          {
            urlPattern: ({ request }) => request.destination === "image",
            handler: "CacheFirst",
            options: {
              cacheName: "menu-images",
              expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  test: {
    environment: "jsdom",
    setupFiles: ["./src/setupTests.js"],
  },
});
