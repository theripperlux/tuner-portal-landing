import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "*.js",
    "scripts/**",
    // Third-party style bundle served as-is.
    "public/dyno/**",
  ]),
  {
    rules: {
      // Same as the website/admin apps: these React-compiler rules flag the
      // normal "read browser storage after mount" / polling patterns.
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/refs": "off",
      // Older marketing modules still use `any`; tracked as warnings so new
      // code is flagged without blocking every lint run.
      "@typescript-eslint/no-explicit-any": "warn",
    },
  },
]);

export default eslintConfig;
