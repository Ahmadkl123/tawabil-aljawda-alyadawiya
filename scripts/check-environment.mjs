/**
 * check-environment.mjs
 * Verifies that all required environment variables exist.
 * Never prints secret values.
 * Run: npm run check:env
 */
import { readFileSync, existsSync } from "node:fs";

const RED = "\x1b[31m";
const GRN = "\x1b[32m";
const YLW = "\x1b[33m";
const RST = "\x1b[0m";

function ok(msg) { console.log(GRN + "  ✓ " + RST + msg); }
function warn(msg) { console.log(YLW + "  ⚠ " + RST + msg); }
function fail(msg) { console.log(RED + "  ✗ " + RST + msg); }

// Load .env.local if it exists (not required in CI)
if (existsSync(".env.local")) {
  for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
    const m = /^([A-Z0-9_]+)=(.+)$/.exec(line.trim());
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
  }
}

console.log("\nEnvironment check for Tawabil Aljawda Alyadawiya\n");

let errors = 0;
let warnings = 0;

function check(name, { required = false, minLength = 0, demo = false } = {}) {
  const value = process.env[name];
  if (!value) {
    if (required) { fail(`${name} is MISSING (required)`); errors++; }
    else if (demo) warn(`${name} not set (optional — only needed for demo)`);
    else warn(`${name} not set (optional)`);
    return;
  }
  if (minLength && value.length < minLength) {
    fail(`${name} is too short (minimum ${minLength} characters)`);
    errors++;
    return;
  }
  ok(`${name} is set (${value.length} chars)`);
}

// Required for hosted Supabase connection
check("DATABASE_URL", { required: false });   // Not required in CI (uses PGlite)
check("SUPABASE_URL", { required: false });
check("SUPABASE_PUBLISHABLE_KEY", { required: false });

// Required for production SEO
check("SITE_URL", { required: false });

// Optional but recommended
check("CONTACT_RATE_SECRET", { minLength: 16 });

// Demo only
check("DEMO_ADMIN_PASSWORD", { demo: true, minLength: 8 });

// Runtime flags (usually set by framework/CI)
const runtimeFlags = [
  "NODE_ENV", "LOCAL_PREVIEW", "REGRESSION_FIXTURES",
  "CI", "VERCEL", "VERCEL_ENV", "NEXT_TELEMETRY_DISABLED"
];
const setFlags = runtimeFlags.filter((f) => process.env[f]);
if (setFlags.length) ok(`Runtime flags: ${setFlags.join(", ")}`);

// Security check: secrets must NOT have NEXT_PUBLIC_ prefix
const dangerousPublicVars = Object.keys(process.env).filter(
  (k) => k.startsWith("NEXT_PUBLIC_") && k !== "NEXT_PUBLIC_SUPABASE_URL"
);
if (dangerousPublicVars.length) {
  for (const v of dangerousPublicVars) {
    fail(`SECURITY: ${v} is prefixed NEXT_PUBLIC_ — secrets must stay server-side only`);
    errors++;
  }
}

// CA certificate
if (existsSync("supabase/prod-ca-2021.crt")) {
  ok("supabase/prod-ca-2021.crt found");
} else {
  fail("supabase/prod-ca-2021.crt MISSING — Supabase TLS will fail");
  errors++;
}

// Check DATABASE_URL is not accidentally exposed as a public var
if (process.env.NEXT_PUBLIC_DATABASE_URL) {
  fail("SECURITY: NEXT_PUBLIC_DATABASE_URL found — connection string must be server-side only");
  errors++;
}

console.log();
if (errors > 0) {
  console.log(RED + `${errors} error(s) found` + RST);
  process.exit(1);
} else if (warnings > 0) {
  console.log(YLW + `0 errors, ${warnings} warning(s)` + RST);
  console.log("Set DATABASE_URL and SUPABASE_* vars in .env.local to test the hosted connection.");
} else {
  console.log(GRN + "All checks passed" + RST);
}
