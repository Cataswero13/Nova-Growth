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
    // App de fidelización: proyecto independiente con su propio ESLint.
    "fidelidad/**",
    // Club La Chiquita: proyecto independiente con su propio ESLint.
    "club-la-chiquita/**",
    // GISA Agente de Seguros: proyecto independiente (Astro).
    "gisa/**",
  ]),
]);

export default eslintConfig;
