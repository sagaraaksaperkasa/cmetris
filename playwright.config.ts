import { defineConfig } from "@playwright/test";

const baseURL = process.env.E2E_BASE_URL ?? "http://127.0.0.1:3140";
const devServer = process.env.E2E_DEV_SERVER === "1";
if (devServer) {
  process.env.NEXT_DIST_DIR = ".next/dev-markdown";
}

export default defineConfig({
  testDir: "./tests",
  use: {
    baseURL,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "chromium", use: { browserName: "chromium" } },
    { name: "webkit", use: { browserName: "webkit" } },
  ],
  ...(process.env.E2E_BASE_URL
    ? {}
    : {
        webServer: {
          command: devServer
            ? "npm run dev -- --hostname 127.0.0.1 --port 3140"
            : "npm run start -- --hostname 127.0.0.1 --port 3140",
          url: "http://127.0.0.1:3140",
          reuseExistingServer: !process.env.CI,
          timeout: 120_000,
        },
      }),
});
