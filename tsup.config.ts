import { defineConfig } from "tsup";

export default defineConfig({
  // index.global.js keeps websites that use the earlier snippet working.
  entry: {
    widget: "embedding/index.tsx",
    "index.global": "embedding/index.tsx",
  },
  format: ["iife"],
  outExtension: () => ({ js: ".js" }),
  platform: "browser",
  target: "es2020",
  bundle: true,
  minify: true,
  splitting: false,
  outDir: "public",
  clean: false,

  define: {
    "process.env.NODE_ENV": JSON.stringify("production"),
  },
});
