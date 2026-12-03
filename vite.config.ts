import adapter from "@sveltejs/adapter-node";
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { execSync } from "node:child_process";
import { resolve } from "node:path";

function getCommitHash() {
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA;
  if (process.env.CI_COMMIT_SHORT_SHA) return process.env.CI_COMMIT_SHORT_SHA;
  if (process.env.VITE_COMMIT_HASH) return process.env.VITE_COMMIT_HASH;

  try {
    return execSync("git rev-parse --short HEAD").toString().trim();
  } catch (error) {
    console.warn("Cannot retrieve git commit hash:", error);
    return "unknown";
  }
}

export default defineConfig({
  plugins: [
    sveltekit({
      adapter: adapter(),
      version: { name: getCommitHash().substring(0, 7) },
    }),
    tailwindcss(),
  ],
  resolve: {
    alias: { "$lib": resolve("src/lib") },
  },
});
