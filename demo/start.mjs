import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

if (process.env.VERCEL || process.env.CI) throw Error("Local preview only");
if (!existsSync(".next/BUILD_ID")) throw Error("Run npm run build first");

// The preview must remain isolated even in a checkout with a configured .env.local.
const file = ".env.demo.local";
if (!existsSync(file)) {
  writeFileSync(
    file,
    "DEMO_ADMIN_PASSWORD=" + randomBytes(24).toString("hex") + "\n",
    {
      flag: "wx",
      mode: 0o600,
    },
  );
}
const password = readFileSync(file, "utf8").match(
  /^DEMO_ADMIN_PASSWORD=(\S{16,128})$/m,
)?.[1];
if (!password)
  throw Error("Set a private DEMO_ADMIN_PASSWORD in .env.demo.local");
const cli = createRequire(import.meta.url).resolve("next/dist/bin/next");
const preview = spawnSync(
  process.execPath,
  [cli, "start", "--hostname", "127.0.0.1", "--port", "3001"],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      DATABASE_URL: "",
      SUPABASE_URL: "",
      SUPABASE_PUBLISHABLE_KEY: "",
      LOCAL_PREVIEW: "1",
      REGRESSION_FIXTURES: "0",
      SITE_URL: "http://127.0.0.1:3001",
      DEMO_ADMIN_PASSWORD: password,
    },
  },
);
process.exitCode = preview.status ?? 1;
