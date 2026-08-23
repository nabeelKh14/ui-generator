import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Auto-generated files:
    "drafts/**",
    "scripts/**",
    // Node.js scripts:
    "*.js",
  ]),
  {
    rules: {
      // Allow setState in effect for hydration patterns (SSR compatibility)
      "react-hooks/set-state-in-effect": "warn",
    },
  },
]);

export default eslintConfig;
