/**
 * check-database.mjs
 * Read-only connectivity and schema check against the hosted Supabase instance.
 * Uses the jawda_backend application role (restricted — no DDL, no secrets).
 * Run: npm run check:db
 *
 * This script never modifies data. It only reads schema metadata and counts.
 */
import { readFileSync, existsSync } from "node:fs";
import postgres from "postgres";

const RED = "\x1b[31m";
const GRN = "\x1b[32m";
const YLW = "\x1b[33m";
const RST = "\x1b[0m";

function ok(msg) { console.log(GRN + "  ✓ " + RST + msg); }
function warn(msg) { console.log(YLW + "  ⚠ " + RST + msg); }
function fail(msg) { console.log(RED + "  ✗ " + RST + msg); }

// Load .env.local
if (existsSync(".env.local")) {
  for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
    const m = /^([A-Z0-9_]+)=(.+)$/.exec(line.trim());
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
  }
}

const url = process.env.DATABASE_URL;
if (!url) {
  console.log(YLW + "\nDATABASE_URL not set — skipping hosted database check." + RST);
  console.log("Set DATABASE_URL in .env.local to run this check.\n");
  process.exit(0);
}

const caPath = "supabase/prod-ca-2021.crt";
if (!existsSync(caPath)) {
  console.error(RED + "supabase/prod-ca-2021.crt not found" + RST);
  process.exit(1);
}

console.log("\nDatabase check for Tawabil Aljawda Alyadawiya (read-only)\n");

let errors = 0;

const sql = postgres(url, {
  prepare: false,
  max: 1,
  connect_timeout: 15,
  query_timeout: 20,
  ssl: { ca: readFileSync(caPath, "utf8"), rejectUnauthorized: true },
  types: {
    jsonText: {
      to: 3802, from: [3802],
      serialize: (v) => typeof v === "string" ? v : JSON.stringify(v),
      parse: JSON.parse,
    },
  },
});

try {
  // Identity check
  const [id] = await sql`SELECT current_user AS u, current_database() AS db`;
  ok(`Connected as: ${id.u} to database: ${id.db}`);

  if (id.u !== "jawda_backend") {
    warn(`Expected role 'jawda_backend', got '${id.u}'. Checks may fail or over-report permissions.`);
  }

  // Expected tables
  const expectedTables = [
    "profiles", "addresses", "categories", "products", "product_variants",
    "product_images", "product_drafts", "wishlists", "customers", "coupons",
    "delivery_zones", "settings", "orders", "order_items", "reviews",
    "recipes", "instagram", "banners", "contact_messages", "newsletter"
  ];
  const tables = await sql.unsafe(
    `SELECT table_name FROM information_schema.tables
     WHERE table_schema = 'public' AND table_type = 'BASE TABLE'`
  );
  const found = new Set(tables.map((r) => r.table_name));
  for (const t of expectedTables) {
    if (found.has(t)) ok(`Table: ${t}`);
    else { fail(`Table MISSING: ${t}`); errors++; }
  }

  // Key column checks (from the last migration)
  const colChecks = [
    ["delivery_zones", "active", "boolean"],
    ["delivery_zones", "eta", "jsonb"],
    ["orders", "tracking", "text"],
    ["orders", "status", "text"],
    ["addresses", "postal_code", "text"],
    ["addresses", "is_default", "boolean"],
  ];
  const cols = await sql.unsafe(
    `SELECT table_name, column_name, data_type
     FROM information_schema.columns
     WHERE table_schema = 'public'
       AND table_name IN ('delivery_zones','orders','addresses')`
  );
  const colSet = new Set(cols.map((c) => `${c.table_name}.${c.column_name}:${c.data_type}`));
  for (const [table, col, type] of colChecks) {
    if (colSet.has(`${table}.${col}:${type}`)) ok(`Column: ${table}.${col} (${type})`);
    else { fail(`Column MISSING or wrong type: ${table}.${col} (expected ${type})`); errors++; }
  }

  // Status constraint check
  const cons = await sql.unsafe(
    `SELECT pg_get_constraintdef(oid) AS def
     FROM pg_constraint
     WHERE conrelid = 'public.orders'::regclass AND conname = 'orders_status_check'`
  );
  if (cons[0]?.def?.includes("returned")) ok("orders_status_check includes 'returned'");
  else { fail("orders_status_check missing 'returned' status"); errors++; }

  // Functions
  const fnChecks = ["checkout", "update_status", "set_tracking", "write_products", "save_customer_details", "submit_contact"];
  const fns = await sql.unsafe(
    `SELECT routine_name FROM information_schema.routines
     WHERE routine_schema = 'public' AND routine_type = 'FUNCTION'`
  );
  const fnSet = new Set(fns.map((r) => r.routine_name));
  for (const fn of fnChecks) {
    if (fnSet.has(fn)) ok(`Function: ${fn}()`);
    else { fail(`Function MISSING: ${fn}()`); errors++; }
  }

  // Privilege check: jawda_backend can execute set_tracking
  const [setTrack] = await sql`
    SELECT has_function_privilege(
      current_user, 'public.set_tracking(uuid,text)', 'execute'
    ) AS ok`;
  if (setTrack.ok) ok("jawda_backend can execute set_tracking()");
  else { fail("jawda_backend CANNOT execute set_tracking() — grant missing"); errors++; }

  // Data counts (read-only)
  const counts = await sql`
    SELECT
      (SELECT count(*)::int FROM delivery_zones) AS zones,
      (SELECT count(*)::int FROM orders) AS orders,
      (SELECT count(*)::int FROM products WHERE active) AS active_products,
      (SELECT count(*)::int FROM product_drafts) AS drafts,
      (SELECT count(*)::int FROM product_drafts WHERE image IS NOT NULL) AS drafts_with_photo,
      (SELECT count(*)::int FROM product_drafts WHERE storage_url IS NOT NULL) AS drafts_linked,
      (SELECT count(*)::int FROM profiles) AS profiles,
      (SELECT count(*)::int FROM profiles WHERE is_admin) AS admin_profiles
  `;
  const c = counts[0];
  console.log("\n  Hosted database counts:");
  ok(`  delivery_zones: ${c.zones} (expected 0 — owner fills these)`);
  ok(`  orders: ${c.orders}`);
  ok(`  active products: ${c.active_products}`);
  ok(`  product_drafts total: ${c.drafts}`);
  ok(`  product_drafts with photo: ${c.drafts_with_photo}`);
  ok(`  product_drafts linked to Storage: ${c.drafts_linked} (expected 0 until photo import)`);
  ok(`  profiles: ${c.profiles}`);
  if (c.admin_profiles === 0) warn(`  admin profiles: 0 — owner must set is_admin = true`);
  else ok(`  admin profiles: ${c.admin_profiles}`);

  if (c.drafts === 20 && c.drafts_with_photo === 18) {
    warn("Legacy catalog. The new photo migration has not been applied.");
  } else if (c.drafts !== 90 || c.drafts_with_photo !== 89) {
    fail("Unexpected draft inventory. Check catalog migrations and photo associations.");
    errors++;
  }

} catch (error) {
  fail(`Connection failed: ${error.message}`);
  errors++;
} finally {
  await sql.end({ timeout: 5 });
}

console.log();
if (errors > 0) {
  console.log(RED + `${errors} error(s) found` + RST);
  process.exit(1);
} else {
  console.log(GRN + "Database check passed" + RST);
}
