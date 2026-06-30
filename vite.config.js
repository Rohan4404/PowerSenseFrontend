import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    port: 7066,
    // proxy: {
    //   "/api": {
    //     target: "https://api1.systaldyn.xyz:8444",
    //     changeOrigin: true,
    //     secure: false, // disables SSL verification (use only for dev)
    //     rewrite: (path) => path.replace(/^\/api/, ""),
    //   },
    // },

    // proxy: {
    //   "/api": {
    //     target: "https://api1.systaldyn.xyz:6901", // ✅ Correct port
    //     changeOrigin: true,
    //     secure: false, // okay for dev, disables SSL verification
    //   },
    // },
  },
});
