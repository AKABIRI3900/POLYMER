import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: process.env.GITHUB_PAGES === "true" ? "/POLYMER/" : "/",
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:5080",
      "/hangfire": "http://localhost:5080"
    }
  }
});

