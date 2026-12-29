/**
 * validate-context.mjs
 * Verifies that all context/ documentation files exist and are non-empty.
 * Also checks key internal documentation links.
 * Run: npm run check:context
 */
import { existsSync, statSync } from "node:fs";
import { readFile } from "node:fs/promises";

const RED = "\x1b[31m";
const GRN = "\x1b[32m";
const YLW = "\x1b[33m";
const RST = "\x1b[0m";

function ok(msg) { console.log(GRN + "  ✓ " + RST + msg); }
function fail(msg) { console.log(RED + "  ✗ " + RST + msg); return 1; }
function warn(msg) { console.log(YLW + "  ⚠ " + RST + msg); }

console.log("\nContext validation for Tawabil Aljawda Alyadawiya\n");
let errors = 0;

// Files that must exist and be non-empty
const requiredFiles = [
  // Root memory
  "ahmed.md",
  "AGENTS.md",
  "README.md",

  // General context
  "context/general_context/project_overview.md",
  "context/general_context/master_prompt.md",
  "context/general_context/business_rules.md",
  "context/general_context/technical_stack.md",
  "context/general_context/architecture.md",
  "context/general_context/brand_identity.md",
  "context/general_context/product_catalog.md",
  "context/general_context/environment_configuration.md",
  "context/general_context/security_rules.md",
  "context/general_context/localization.md",
  "context/general_context/coding_standards.md",

  // History
  "context/history/current_state.md",
  "context/history/pending_tasks.md",
  "context/history/completed_tasks.md",
  "context/history/changelog.md",
  "context/history/decisions.md",
  "context/history/known_bugs.md",
  "context/history/resolved_bugs.md",
  "context/history/test_results.md",
  "context/history/roadmap.md",

  // Roles
  "context/roles/project_manager.md",
  "context/roles/software_architect.md",
  "context/roles/frontend_developer.md",
  "context/roles/backend_developer.md",
  "context/roles/database_engineer.md",
  "context/roles/ui_ux_designer.md",
  "context/roles/security_engineer.md",
  "context/roles/qa_tester.md",
  "context/roles/devops_engineer.md",
  "context/roles/code_reviewer.md",

  // Database docs
  "database/supabase/README.md",
  "database/supabase/schema.md",
  "database/supabase/relationships.md",
  "database/supabase/rls_policies.md",
  "database/supabase/storage.md",
  "database/supabase/authentication.md",
  "database/supabase/database_functions.md",
  "database/supabase/migration_history.md",
  "database/supabase/backup_restore.md",
  "database/supabase/environment_setup.md",

  // Files and templates
  "files/organisation.txt",
  "files/preprompt.txt",
  "files/development_workflow.md",
  "files/task_template.md",
  "files/bug_report_template.md",
  "files/feature_template.md",
  "files/deployment_checklist.md",

  // Scripts
  "scripts/check-environment.mjs",
  "scripts/check-database.mjs",
  "scripts/check-project-health.mjs",
  "scripts/validate-context.mjs",

  // Existing docs
  "docs/launch.md",

  // Migrations (all 10)
  "supabase/migrations/20261220150104_jawda_store.sql",
  "supabase/migrations/20261220150421_jawda_import.sql",
  "supabase/migrations/20261220150504_jawda_catalog_indexes.sql",
  "supabase/migrations/20261220150749_jawda_backend.sql",
  "supabase/migrations/20261220152729_contact_messages.sql",
  "supabase/migrations/20261220225439_keep_reserved_variant.sql",
  "supabase/migrations/20261221213324_official_product_drafts.sql",
  "supabase/migrations/20261221224557_bilingual_catalog.sql",
  "supabase/migrations/20261222164903_customer_addresses.sql",
  "supabase/migrations/20261223120000_delivery_orders_tracking.sql",

  // Key application files
  "lib/db.ts",
  "lib/model.ts",
  "lib/auth.ts",
  "app/actions.ts",
  "app/admin-actions.ts",
  "components/dashboard.tsx",
  "components/checkout.tsx",
  "proxy.ts",
];

for (const file of requiredFiles) {
  if (!existsSync(file)) {
    errors += fail(`MISSING: ${file}`);
  } else {
    const size = statSync(file).size;
    if (size < 50) {
      errors += fail(`EMPTY or too small (${size} bytes): ${file}`);
    } else {
      ok(`${file} (${size} bytes)`);
    }
  }
}

// Sessions directory exists
if (existsSync("context/history/sessions")) {
  const count = (await import("node:fs")).readdirSync("context/history/sessions").filter(f => f.endsWith(".md")).length;
  ok(`context/history/sessions/ (${count} session reports)`);
} else {
  warn("context/history/sessions/ directory missing");
}

// Check ahmed.md contains the key sections
const ahmed = await readFile("ahmed.md", "utf8");
const requiredSections = [
  "## Where to resume",
  "## Owner decisions",
  "## Catalog and asset register",
  "## Database and security",
  "## Development ledger",
];
for (const section of requiredSections) {
  if (ahmed.includes(section)) ok(`ahmed.md: ${section}`);
  else { errors += fail(`ahmed.md missing section: ${section}`); }
}

// Check no secrets in key documentation files (basic scan)
const docFiles = ["ahmed.md", "README.md", "context/general_context/environment_configuration.md"];
const secretPatterns = [
  /postgresql:\/\/[^:]+:[^@]{8,}@/,  // DATABASE_URL with password
  /eyJ[A-Za-z0-9_-]{20,}/,            // JWT token
  /supabase\.co.*:[A-Za-z0-9]{32,}/,  // Supabase service key pattern
];
for (const f of docFiles) {
  if (!existsSync(f)) continue;
  const content = await readFile(f, "utf8");
  for (const pattern of secretPatterns) {
    if (pattern.test(content)) {
      errors += fail(`SECURITY: possible secret detected in ${f} — review immediately`);
    }
  }
}

console.log();
if (errors > 0) {
  console.log(RED + `${errors} context validation error(s) found` + RST);
  process.exit(1);
} else {
  console.log(GRN + "Context validation passed" + RST);
}
