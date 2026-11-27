import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: true,
    // Forward API calls to the Express server during development.
    proxy: { "/api": "http://localhost:4000" },
  },
});
