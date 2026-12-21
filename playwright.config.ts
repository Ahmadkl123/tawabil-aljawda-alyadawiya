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
  webServer: {
    command: "npm run start -- --hostname 127.0.0.1 --port 3188",
    url: "http://127.0.0.1:3188/fr",
    env: {
      LOCAL_PREVIEW: "1",
      REGRESSION_FIXTURES: "1",
      DATABASE_URL: "",
      DEMO_ADMIN_PASSWORD: process.env.DEMO_ADMIN_PASSWORD,
    },
    timeout: 90000,
  },
});
