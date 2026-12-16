import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In dev, /api goes to the `api` function running in the Firebase emulator.
// In production, Firebase Hosting rewrites /api/** to the same function.
const FUNCTIONS_EMULATOR =
  "http://127.0.0.1:5001/demo-phone-alone/asia-southeast1/api";

const vendor = (name, pattern) => ({ name, test: pattern });

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.js"],
    css: false,
    restoreMocks: true,
  },
  server: {
    port: 5173,
    proxy: {
      "/api": { target: FUNCTIONS_EMULATOR, changeOrigin: true },
    },
  },
  build: {
    rolldownOptions: {
      output: {
        // Long-lived vendor chunks cache well and keep the app chunk small.
        codeSplitting: {
          groups: [
            vendor("firebase", /node_modules[\\/]@?firebase/),
            vendor("react", /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/),
            vendor("redux", /node_modules[\\/](@reduxjs|redux|react-redux|immer|reselect)/),
            vendor("ui", /node_modules[\\/](react-bootstrap|@restart|@react-aria|@fortawesome|@popperjs|bootstrap)/),
          ],
        },
      },
    },
  },
});
