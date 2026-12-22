import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { once } from "node:events";
import { demoEntry } from "./entry.mjs";

if (process.env.VERCEL || process.env.CI) throw Error("Local preview only");
const dev = process.argv[2] === "--dev";
if (!dev && !existsSync(".next/BUILD_ID"))
  throw Error("Run npm run build first");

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
// Refuse to leave a different storefront silently serving the default port.
const entry = demoEntry().listen(3000, "127.0.0.1");
await once(entry, "listening");
const preview = spawn(
  process.execPath,
  [
    cli,
    ...(dev ? ["dev", "--webpack"] : ["start"]),
    "--hostname",
    "127.0.0.1",
    "--port",
    "3001",
  ],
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
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, () => preview.kill(signal));
}
try {
  const [code] = await once(preview, "exit");
  process.exitCode = code ?? 1;
} finally {
  entry.close();
}
