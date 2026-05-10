// import { defineConfig } from 'vite';
// import react from '@vitejs/plugin-react';

// export default defineConfig({
//   plugins: [react()],
//   css: {
//     postcss: './postcss.config.js', // 🔥 Si tu utilises PostCSS
//   },
//   server: {
//     host: '0.0.0.0',         // 🔥 Permet l'accès depuis d'autres appareils
//     port: 5175,              // ✅ Port de Vite
//     proxy: {
//       '/api': {
//         target: 'http://localhost:5002',
//         changeOrigin: true,
//         secure: false,
//       }
//     }
//   }
// });
// vite.config.js
// import { defineConfig } from "vite";
// import react from "@vitejs/plugin-react";

// export default defineConfig({
//   plugins: [react()],
//   server: {
//     proxy: {
//       "/api": {
//         target: "http://localhost:5002",
//         changeOrigin: true,
//       },
//       "/uploads": {
//         target: "http://localhost:5002",
//         changeOrigin: true,
//       },
//     },
//   },
// });
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5179,          // 👈 force le port 5179
    strictPort: true,    // 👈 empêche Vite de changer automatiquement de port
    proxy: {
      "/api": {
        target: "http://localhost:5002",
        changeOrigin: true,
      },
      "/uploads": {
        target: "http://localhost:5002",
        changeOrigin: true,
      },
    },
  },
});
