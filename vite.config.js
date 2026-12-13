import process from "node:process";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: process.env.GITHUB_PAGES === "true" ? "/people-desk-rect/" : "/",
  plugins: [react()],
  test: {
    environment: "jsdom",
  },
});
