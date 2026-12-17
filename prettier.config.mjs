/** @type {import('prettier').Config} */
const config = {
  // General
  printWidth: 100,
  tabWidth: 2,
  useTabs: false,

  // JavaScript / TypeScript
  semi: true,
  singleQuote: true,
  quoteProps: 'as-needed',
  trailingComma: 'all',

  // JSX
  jsxSingleQuote: false,

  // Formatting
  bracketSpacing: true,
  bracketSameLine: false,
  arrowParens: 'always',

  // Line endings
  endOfLine: 'lf',
};

export default config;
