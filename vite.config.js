import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// Dev: the browser talks only to the Vite server; /api and /socket.io are proxied to the backend (same-origin => cookies just work).
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const target = env.DEV_API_TARGET || "http://localhost:5100";
  return {
    plugins: [react()],
    server: { port: 5173, allowedHosts: env.DEV_ALLOWED_HOSTS ? env.DEV_ALLOWED_HOSTS.split(",").map((h) => h.trim()) : undefined, proxy: { "/api": { target, changeOrigin: false }, "/socket.io": { target, ws: true, changeOrigin: false } } },
    build: { outDir: "dist", sourcemap: false, chunkSizeWarningLimit: 900 },
  };
});
