// ESLint flat config: JS + typescript-eslint type-checked rules for the whole package.
import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: ["dist/**", "coverage/**", "node_modules/**"],
  },
  js.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    // Config and example files are not part of the published type project.
    files: ["*.config.ts", "*.config.js", "examples/**/*.ts"],
    ...tseslint.configs.disableTypeChecked,
  },
);
