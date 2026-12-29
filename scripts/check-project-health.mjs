/**
 * check-project-health.mjs
 * Runs lint, typecheck, dbtest and build to verify overall project health.
 * Run: npm run check:health
 * Full suite including browser tests: npm run verify
 */
import { spawnSync } from "node:child_process";

const RED = "\x1b[31m";
const GRN = "\x1b[32m";
const YLW = "\x1b[33m";
const RST = "\x1b[0m";

console.log("\nProject health check for Tawabil Aljawda Alyadawiya\n");

let failed = 0;
const results = [];

function run(label, command, args, extraEnv = {}) {
  process.stdout.write(`  Running ${label}... `);
  const result = spawnSync(command, args, {
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, ...extraEnv },
    encoding: "utf8",
    shell: true,
  });
  if (result.status === 0) {
    console.log(GRN + "PASS" + RST);
    results.push({ label, pass: true });
  } else {
    console.log(RED + "FAIL" + RST);
    results.push({ label, pass: false, output: (result.stdout + result.stderr).trim() });
    failed++;
  }
  return result.status === 0;
}

run("lint (ESLint)", "npm", ["run", "lint"]);
run("typecheck (TypeScript)", "npm", ["run", "typecheck"]);
run("dbtest (Node test runner)", "npm", ["run", "dbtest"]);
run("build (webpack production)", "npm", ["run", "build"], {
  NEXT_TELEMETRY_DISABLED: "1",
});

console.log("\n--- Summary ---");
for (const r of results) {
  if (r.pass) console.log(GRN + "  ✓ " + RST + r.label);
  else {
    console.log(RED + "  ✗ " + RST + r.label);
    if (r.output) {
      // Print first 20 lines of error output
      const lines = r.output.split("\n").slice(0, 20).join("\n");
      console.log(YLW + lines + RST);
    }
  }
}

console.log();
if (failed > 0) {
  console.log(RED + `${failed} check(s) failed. Fix before committing.` + RST);
  process.exit(1);
} else {
  console.log(GRN + "All health checks passed." + RST);
  console.log(YLW + "Run 'npm test' separately to run the full 55-test Playwright suite." + RST);
}
