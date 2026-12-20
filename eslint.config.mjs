import core from "eslint-config-next/core-web-vitals";
import ts from "eslint-config-next/typescript";
const config = [
  ...core,
  ...ts,
  {
    ignores: [
      ".next/**",
      ".github/modernize/.runtime/**",
      "next-env.d.ts",
      "test-results/**",
      "playwright-report/**",
    ],
  },
];
export default config;
