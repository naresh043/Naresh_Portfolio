import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      strategies: "injectManifest",
      srcDir: "src",
      filename: "sw.js",
      registerType: "prompt",
      injectRegister: false,
      manifest: false, // Using public/manifest.webmanifest as single source of truth
      includeAssets: [
        "favicon.png",
        "offline.html",
        "offline.js",
        "manifest.webmanifest",
        "icons/apple-touch-icon.png",
        "icons/pwa-192x192.png",
        "icons/pwa-512x512.png",
        "icons/pwa-maskable-512x512.png",
      ],
      injectManifest: {
        globPatterns: ["**/*.{js,css,html,png,svg,jpg,jpeg,webp,woff2,webmanifest}"],
        globIgnores: [
          "**/node_modules/**/*",
          "**/vendor-3d-*.js",
          "**/*.glb",
          "**/*.gltf",
          "**/*.hdr",
          "**/*.ktx2",
          "**/*.wasm",
          "certificates/**",
          "nareshresume.pdf",
          "naresh-og.jpg",
          "_headers",
          "_redirects",
          "robots.txt",
          "sitemap.xml",
        ],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
      },
      devOptions: {
        enabled: false,
      },
    }),
  ],
  base: "/",
  build: {
    target: "es2020",
    cssCodeSplit: true,
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined;

          if (
            /[\\/]node_modules[\\/](react|react-dom|scheduler|react-router|react-router-dom|@remix-run[\\/]router)[\\/]/.test(
              id
            )
          ) {
            return "vendor-react";
          }

          if (
            /[\\/]node_modules[\\/](three|@react-three|three-stdlib|three-mesh-bvh|troika-|camera-controls|maath|meshline|suspend-react|tunnel-rat|utility-types|detect-gpu)[\\/]/.test(
              id
            )
          ) {
            return "vendor-3d";
          }

          if (
            /[\\/]node_modules[\\/](framer-motion|motion-dom|motion-utils)[\\/]/.test(
              id
            )
          ) {
            return "vendor-motion";
          }

          if (
            /[\\/]node_modules[\\/](@tanstack[\\/]react-query|axios)[\\/]/.test(
              id
            )
          ) {
            return "vendor-data";
          }

          if (/[\\/]node_modules[\\/](lenis|sonner)[\\/]/.test(id)) {
            return "vendor-ux";
          }

          return undefined;
        },
      },
    },
  },
});
