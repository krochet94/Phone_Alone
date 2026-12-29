import js from "@eslint/js";
import globals from "globals";

// Size limits from the project code standards: files up to 300 lines,
// functions up to 100 lines, complexity up to 20 (tests exempt from the function limit).
const sizeRules = {
  "max-lines": ["error", { max: 300, skipBlankLines: false, skipComments: false }],
  "max-lines-per-function": ["error", { max: 100, skipBlankLines: true, skipComments: true }],
  complexity: ["error", 20],
};

export default [
  { ignores: ["node_modules", "coverage"] },
  js.configs.recommended,
  {
    // The API and its scripts are CommonJS on Node.
    files: ["index.js", "src/**/*.js", "scripts/**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "commonjs",
      globals: globals.node,
    },
    rules: {
      ...sizeRules,
      "no-unused-vars": ["error", { args: "after-used", argsIgnorePattern: "^_" }],
    },
  },
  {
    // Vitest suites are ES modules.
    files: ["test/**/*.js", "*.mjs"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: globals.node,
    },
    rules: {
      ...sizeRules,
      "max-lines-per-function": "off",
      "no-unused-vars": ["error", { args: "after-used", argsIgnorePattern: "^_" }],
    },
  },
];
