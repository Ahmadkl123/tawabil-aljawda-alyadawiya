import { defineConfig } from "@playwright/test";
import { randomUUID } from "node:crypto";
process.env.DEMO_ADMIN_PASSWORD ||= randomUUID();
export default defineConfig({
  workers: 1,
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  timeout: 90000,
  expect: { timeout: 15000 },
  use: {
    baseURL: "http://127.0.0.1:3188",
    channel: process.env.CI ? "chromium" : "chrome",
    reducedMotion: "reduce",
  },
  // Existing out-of-stock, sale and draft scenarios use independent fixtures.
  webServer: [3188, 3189].map((port) => ({
    command: "npm run start -- --hostname 127.0.0.1 --port " + port,
    url: "http://127.0.0.1:" + port + "/fr",
    env: {
      LOCAL_PREVIEW: "1",
      REGRESSION_FIXTURES: port === 3188 ? "1" : "0",
      DATABASE_URL: "",
      SUPABASE_URL: "",
      SUPABASE_PUBLISHABLE_KEY: "",
      DEMO_ADMIN_PASSWORD: process.env.DEMO_ADMIN_PASSWORD!,
    },
    timeout: 90000,
  })),
});
