module.exports = {
  root: true,
  ignorePatterns: ["dist/", "node_modules/"],
  env: {
    browser: true,
    es2021: true,
  },
  extends: [
    "eslint:recommended",
    "plugin:react/recommended",
    "plugin:react-hooks/recommended",
    "plugin:react/jsx-runtime",
  ],
  parserOptions: {
    ecmaVersion: "latest",
    sourceType: "module",
  },
  settings: {
    react: {
      version: "detect",
    },
  },
  overrides: [
    {
      files: ["public/sw.js"],
      env: {
        browser: false,
        serviceworker: true,
      },
    },
  ],
};
