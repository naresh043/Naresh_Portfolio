// vite.config.mjs
import { defineConfig } from "file:///C:/Users/Nareshkumar/Desktop/Naresh_Portfolio/node_modules/vite/dist/node/index.js";
import react from "file:///C:/Users/Nareshkumar/Desktop/Naresh_Portfolio/node_modules/@vitejs/plugin-react/dist/index.js";
import tailwindcss from "file:///C:/Users/Nareshkumar/Desktop/Naresh_Portfolio/node_modules/@tailwindcss/vite/dist/index.mjs";
import { VitePWA } from "file:///C:/Users/Nareshkumar/Desktop/Naresh_Portfolio/node_modules/vite-plugin-pwa/dist/index.js";
var vite_config_default = defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      strategies: "injectManifest",
      srcDir: "src",
      filename: "sw.js",
      registerType: "prompt",
      injectRegister: false,
      manifest: false,
      // Using public/manifest.webmanifest as single source of truth
      includeAssets: [
        "favicon.png",
        "offline.html",
        "offline.js",
        "manifest.webmanifest",
        "icons/apple-touch-icon.png",
        "icons/pwa-192x192.png",
        "icons/pwa-512x512.png",
        "icons/pwa-maskable-512x512.png"
      ],
      injectManifest: {
        globPatterns: ["**/*.{js,css,html,png,svg,jpg,jpeg,webp,woff2,webmanifest}"],
        globIgnores: [
          "**/node_modules/**/*",
          "certificates/**",
          "nareshresume.pdf",
          "naresh-og.jpg",
          "_headers",
          "_redirects",
          "robots.txt",
          "sitemap.xml"
        ],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024
      },
      devOptions: {
        enabled: false
      }
    })
  ],
  base: "/",
  build: {
    target: "es2020",
    cssCodeSplit: true,
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return void 0;
          if (/[\\/]node_modules[\\/](react|react-dom|scheduler|react-router|react-router-dom|@remix-run[\\/]router)[\\/]/.test(
            id
          )) {
            return "vendor-react";
          }
          if (/[\\/]node_modules[\\/](framer-motion|motion-dom|motion-utils)[\\/]/.test(
            id
          )) {
            return "vendor-motion";
          }
          if (/[\\/]node_modules[\\/](@tanstack[\\/]react-query|axios)[\\/]/.test(
            id
          )) {
            return "vendor-data";
          }
          if (/[\\/]node_modules[\\/](lenis|sonner)[\\/]/.test(id)) {
            return "vendor-ux";
          }
          return void 0;
        }
      }
    }
  }
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcubWpzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfZGlybmFtZSA9IFwiQzpcXFxcVXNlcnNcXFxcTmFyZXNoa3VtYXJcXFxcRGVza3RvcFxcXFxOYXJlc2hfUG9ydGZvbGlvXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCJDOlxcXFxVc2Vyc1xcXFxOYXJlc2hrdW1hclxcXFxEZXNrdG9wXFxcXE5hcmVzaF9Qb3J0Zm9saW9cXFxcdml0ZS5jb25maWcubWpzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ltcG9ydF9tZXRhX3VybCA9IFwiZmlsZTovLy9DOi9Vc2Vycy9OYXJlc2hrdW1hci9EZXNrdG9wL05hcmVzaF9Qb3J0Zm9saW8vdml0ZS5jb25maWcubWpzXCI7aW1wb3J0IHsgZGVmaW5lQ29uZmlnIH0gZnJvbSBcInZpdGVcIjtcclxuaW1wb3J0IHJlYWN0IGZyb20gXCJAdml0ZWpzL3BsdWdpbi1yZWFjdFwiO1xyXG5pbXBvcnQgdGFpbHdpbmRjc3MgZnJvbSBcIkB0YWlsd2luZGNzcy92aXRlXCI7XHJcbmltcG9ydCB7IFZpdGVQV0EgfSBmcm9tIFwidml0ZS1wbHVnaW4tcHdhXCI7XHJcblxyXG4vLyBodHRwczovL3ZpdGVqcy5kZXYvY29uZmlnL1xyXG5leHBvcnQgZGVmYXVsdCBkZWZpbmVDb25maWcoe1xyXG4gIHBsdWdpbnM6IFtcclxuICAgIHJlYWN0KCksXHJcbiAgICB0YWlsd2luZGNzcygpLFxyXG4gICAgVml0ZVBXQSh7XHJcbiAgICAgIHN0cmF0ZWdpZXM6IFwiaW5qZWN0TWFuaWZlc3RcIixcclxuICAgICAgc3JjRGlyOiBcInNyY1wiLFxyXG4gICAgICBmaWxlbmFtZTogXCJzdy5qc1wiLFxyXG4gICAgICByZWdpc3RlclR5cGU6IFwicHJvbXB0XCIsXHJcbiAgICAgIGluamVjdFJlZ2lzdGVyOiBmYWxzZSxcclxuICAgICAgbWFuaWZlc3Q6IGZhbHNlLCAvLyBVc2luZyBwdWJsaWMvbWFuaWZlc3Qud2VibWFuaWZlc3QgYXMgc2luZ2xlIHNvdXJjZSBvZiB0cnV0aFxyXG4gICAgICBpbmNsdWRlQXNzZXRzOiBbXHJcbiAgICAgICAgXCJmYXZpY29uLnBuZ1wiLFxyXG4gICAgICAgIFwib2ZmbGluZS5odG1sXCIsXHJcbiAgICAgICAgXCJvZmZsaW5lLmpzXCIsXHJcbiAgICAgICAgXCJtYW5pZmVzdC53ZWJtYW5pZmVzdFwiLFxyXG4gICAgICAgIFwiaWNvbnMvYXBwbGUtdG91Y2gtaWNvbi5wbmdcIixcclxuICAgICAgICBcImljb25zL3B3YS0xOTJ4MTkyLnBuZ1wiLFxyXG4gICAgICAgIFwiaWNvbnMvcHdhLTUxMng1MTIucG5nXCIsXHJcbiAgICAgICAgXCJpY29ucy9wd2EtbWFza2FibGUtNTEyeDUxMi5wbmdcIixcclxuICAgICAgXSxcclxuICAgICAgaW5qZWN0TWFuaWZlc3Q6IHtcclxuICAgICAgICBnbG9iUGF0dGVybnM6IFtcIioqLyoue2pzLGNzcyxodG1sLHBuZyxzdmcsanBnLGpwZWcsd2VicCx3b2ZmMix3ZWJtYW5pZmVzdH1cIl0sXHJcbiAgICAgICAgZ2xvYklnbm9yZXM6IFtcclxuICAgICAgICAgIFwiKiovbm9kZV9tb2R1bGVzLyoqLypcIixcclxuICAgICAgICAgIFwiY2VydGlmaWNhdGVzLyoqXCIsXHJcbiAgICAgICAgICBcIm5hcmVzaHJlc3VtZS5wZGZcIixcclxuICAgICAgICAgIFwibmFyZXNoLW9nLmpwZ1wiLFxyXG4gICAgICAgICAgXCJfaGVhZGVyc1wiLFxyXG4gICAgICAgICAgXCJfcmVkaXJlY3RzXCIsXHJcbiAgICAgICAgICBcInJvYm90cy50eHRcIixcclxuICAgICAgICAgIFwic2l0ZW1hcC54bWxcIixcclxuICAgICAgICBdLFxyXG4gICAgICAgIG1heGltdW1GaWxlU2l6ZVRvQ2FjaGVJbkJ5dGVzOiAzICogMTAyNCAqIDEwMjQsXHJcbiAgICAgIH0sXHJcbiAgICAgIGRldk9wdGlvbnM6IHtcclxuICAgICAgICBlbmFibGVkOiBmYWxzZSxcclxuICAgICAgfSxcclxuICAgIH0pLFxyXG4gIF0sXHJcbiAgYmFzZTogXCIvXCIsXHJcbiAgYnVpbGQ6IHtcclxuICAgIHRhcmdldDogXCJlczIwMjBcIixcclxuICAgIGNzc0NvZGVTcGxpdDogdHJ1ZSxcclxuICAgIHNvdXJjZW1hcDogZmFsc2UsXHJcbiAgICByb2xsdXBPcHRpb25zOiB7XHJcbiAgICAgIG91dHB1dDoge1xyXG4gICAgICAgIG1hbnVhbENodW5rcyhpZCkge1xyXG4gICAgICAgICAgaWYgKCFpZC5pbmNsdWRlcyhcIm5vZGVfbW9kdWxlc1wiKSkgcmV0dXJuIHVuZGVmaW5lZDtcclxuXHJcbiAgICAgICAgICBpZiAoXHJcbiAgICAgICAgICAgIC9bXFxcXC9dbm9kZV9tb2R1bGVzW1xcXFwvXShyZWFjdHxyZWFjdC1kb218c2NoZWR1bGVyfHJlYWN0LXJvdXRlcnxyZWFjdC1yb3V0ZXItZG9tfEByZW1peC1ydW5bXFxcXC9dcm91dGVyKVtcXFxcL10vLnRlc3QoXHJcbiAgICAgICAgICAgICAgaWRcclxuICAgICAgICAgICAgKVxyXG4gICAgICAgICAgKSB7XHJcbiAgICAgICAgICAgIHJldHVybiBcInZlbmRvci1yZWFjdFwiO1xyXG4gICAgICAgICAgfVxyXG5cclxuICAgICAgICAgIGlmIChcclxuICAgICAgICAgICAgL1tcXFxcL11ub2RlX21vZHVsZXNbXFxcXC9dKGZyYW1lci1tb3Rpb258bW90aW9uLWRvbXxtb3Rpb24tdXRpbHMpW1xcXFwvXS8udGVzdChcclxuICAgICAgICAgICAgICBpZFxyXG4gICAgICAgICAgICApXHJcbiAgICAgICAgICApIHtcclxuICAgICAgICAgICAgcmV0dXJuIFwidmVuZG9yLW1vdGlvblwiO1xyXG4gICAgICAgICAgfVxyXG5cclxuICAgICAgICAgIGlmIChcclxuICAgICAgICAgICAgL1tcXFxcL11ub2RlX21vZHVsZXNbXFxcXC9dKEB0YW5zdGFja1tcXFxcL11yZWFjdC1xdWVyeXxheGlvcylbXFxcXC9dLy50ZXN0KFxyXG4gICAgICAgICAgICAgIGlkXHJcbiAgICAgICAgICAgIClcclxuICAgICAgICAgICkge1xyXG4gICAgICAgICAgICByZXR1cm4gXCJ2ZW5kb3ItZGF0YVwiO1xyXG4gICAgICAgICAgfVxyXG5cclxuICAgICAgICAgIGlmICgvW1xcXFwvXW5vZGVfbW9kdWxlc1tcXFxcL10obGVuaXN8c29ubmVyKVtcXFxcL10vLnRlc3QoaWQpKSB7XHJcbiAgICAgICAgICAgIHJldHVybiBcInZlbmRvci11eFwiO1xyXG4gICAgICAgICAgfVxyXG5cclxuICAgICAgICAgIHJldHVybiB1bmRlZmluZWQ7XHJcbiAgICAgICAgfSxcclxuICAgICAgfSxcclxuICAgIH0sXHJcbiAgfSxcclxufSk7XHJcbiJdLAogICJtYXBwaW5ncyI6ICI7QUFBcVUsU0FBUyxvQkFBb0I7QUFDbFcsT0FBTyxXQUFXO0FBQ2xCLE9BQU8saUJBQWlCO0FBQ3hCLFNBQVMsZUFBZTtBQUd4QixJQUFPLHNCQUFRLGFBQWE7QUFBQSxFQUMxQixTQUFTO0FBQUEsSUFDUCxNQUFNO0FBQUEsSUFDTixZQUFZO0FBQUEsSUFDWixRQUFRO0FBQUEsTUFDTixZQUFZO0FBQUEsTUFDWixRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixjQUFjO0FBQUEsTUFDZCxnQkFBZ0I7QUFBQSxNQUNoQixVQUFVO0FBQUE7QUFBQSxNQUNWLGVBQWU7QUFBQSxRQUNiO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFBQSxNQUNBLGdCQUFnQjtBQUFBLFFBQ2QsY0FBYyxDQUFDLDREQUE0RDtBQUFBLFFBQzNFLGFBQWE7QUFBQSxVQUNYO0FBQUEsVUFDQTtBQUFBLFVBQ0E7QUFBQSxVQUNBO0FBQUEsVUFDQTtBQUFBLFVBQ0E7QUFBQSxVQUNBO0FBQUEsVUFDQTtBQUFBLFFBQ0Y7QUFBQSxRQUNBLCtCQUErQixJQUFJLE9BQU87QUFBQSxNQUM1QztBQUFBLE1BQ0EsWUFBWTtBQUFBLFFBQ1YsU0FBUztBQUFBLE1BQ1g7QUFBQSxJQUNGLENBQUM7QUFBQSxFQUNIO0FBQUEsRUFDQSxNQUFNO0FBQUEsRUFDTixPQUFPO0FBQUEsSUFDTCxRQUFRO0FBQUEsSUFDUixjQUFjO0FBQUEsSUFDZCxXQUFXO0FBQUEsSUFDWCxlQUFlO0FBQUEsTUFDYixRQUFRO0FBQUEsUUFDTixhQUFhLElBQUk7QUFDZixjQUFJLENBQUMsR0FBRyxTQUFTLGNBQWMsRUFBRyxRQUFPO0FBRXpDLGNBQ0UsNkdBQTZHO0FBQUEsWUFDM0c7QUFBQSxVQUNGLEdBQ0E7QUFDQSxtQkFBTztBQUFBLFVBQ1Q7QUFFQSxjQUNFLHFFQUFxRTtBQUFBLFlBQ25FO0FBQUEsVUFDRixHQUNBO0FBQ0EsbUJBQU87QUFBQSxVQUNUO0FBRUEsY0FDRSwrREFBK0Q7QUFBQSxZQUM3RDtBQUFBLFVBQ0YsR0FDQTtBQUNBLG1CQUFPO0FBQUEsVUFDVDtBQUVBLGNBQUksNENBQTRDLEtBQUssRUFBRSxHQUFHO0FBQ3hELG1CQUFPO0FBQUEsVUFDVDtBQUVBLGlCQUFPO0FBQUEsUUFDVDtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUNGLENBQUM7IiwKICAibmFtZXMiOiBbXQp9Cg==
