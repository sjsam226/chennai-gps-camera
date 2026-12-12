import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

const rootDir = dirname(fileURLToPath(import.meta.url));
const sslWanted =
  process.env.GPSCAM_DEV_SSL === "1" ||
  process.env.npm_lifecycle_event === "dev:ssl";

function loadDevHttps():
  | { key: Buffer; cert: Buffer }
  | undefined {
  if (!sslWanted) return undefined;
  const keyPath = join(rootDir, ".certs", "localhost-key.pem");
  const certPath = join(rootDir, ".certs", "localhost-cert.pem");
  if (!existsSync(keyPath) || !existsSync(certPath)) {
    throw new Error(
      "HTTPS requested but app/.certs/localhost-{key,cert}.pem missing. Run: npm run gen:cert"
    );
  }
  return {
    key: readFileSync(keyPath),
    cert: readFileSync(certPath),
  };
}

const https = loadDevHttps();

export default defineConfig({
  define: {
    // build stamp — shown in About so users can confirm auto-update landed
    __BUILD_TS__: JSON.stringify(new Date().toISOString()),
  },
  server: {
    host: true,
    ...(https ? { https } : {}),
  },
  preview: {
    host: true,
    ...(https ? { https } : {}),
  },
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icons/*.png"],
      manifest: {
        name: "GPS Cam",
        short_name: "GPS Cam",
        description:
          "GPS camera that stamps the address, DIGIPIN, ward and police station on every photo. Private, works offline.",
        start_url: "/",
        display: "standalone",
        // layout is portrait-designed; landscape is handled by rotating
        // the UI elements in place (lib/orientation.ts), camera-app style
        orientation: "portrait",
        theme_color: "#0b0f14",
        background_color: "#0b0f14",
        icons: [
          { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
          {
            src: "/icons/icon-maskable-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        // Core app shell + the Chennai pilot pack are precached (fully
        // offline from first visit there); other region packs fetch on
        // demand and live in IndexedDB. Face-detection wasm/models cache
        // on first use.
        globPatterns: [
          "**/*.{js,css,html,png,svg,woff2}",
          "data/packs/chennai.json",
        ],
        // download/ holds the Android APK — served, never precached.
        // privacy.html is a legal page that must always be current — never
        // precache it (a stale precached copy once kept showing an outdated
        // contact), so it's fetched fresh from the network every time.
        globIgnores: [
          "mediapipe/**",
          "models/**",
          "download/**",
          "og-card.png",
          "privacy.html",
          "ocr/**", // tesseract worker/core/lang — fetched on first OCR use
        ],
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        navigateFallback: "index.html",
        // keep /privacy.html out of the SPA navigation fallback so it hits
        // the network directly instead of being served index.html
        navigateFallbackDenylist: [/^\/privacy\.html$/],
        runtimeCaching: [
          {
            // pack index stays fresh (it drives OTA data updates)
            urlPattern: /\/data\/packs\/index\.json/,
            handler: "NetworkFirst",
            options: { cacheName: "geodata", networkTimeoutSeconds: 4 },
          },
          {
            // versioned pack fetches (?v=hash)
            urlPattern: /\/data\/packs\/.*\.json/,
            handler: "StaleWhileRevalidate",
            options: { cacheName: "geodata" },
          },
          {
            urlPattern: /\/(mediapipe|models)\//,
            handler: "CacheFirst",
            options: {
              cacheName: "detect-models",
              expiration: { maxEntries: 12 },
            },
          },
        ],
      },
    }),
  ],
});
