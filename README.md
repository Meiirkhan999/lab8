# Lab 10: Testing and Deployment

Student Name: Meiir Khan
Student ID: [enter-your-id-here]
Date: 20 марта 2026

## Overview

Todo app built in React + TypeScript + Vite with Jest + React Testing Library.

## Run locally

- `npm install`
- `npm run dev`
- `npm run test`
- `npm run test:coverage`
- `npm run build`

## Task 1: Unit Testing with Jest + RTL

Files:
- `src/components/TodoList.tsx`
- `src/components/TodoList.test.tsx`
- `jest.config.js`
- `jest.setup.ts`

Test commands:
- `npm test`
- `npm run test:coverage`

## Task 2: Production and Deployment

Files:
- `vite.config.ts`
- `.env.production`
- `.gitignore`
- `vercel.json`
- `.github/workflows/ci.yml`

CI command (GitHub Actions): `npm test -- --coverage` and `npm run build`.

### Deployed app URL

[Add your Vercel/Netlify URL here]

## Notes

- Jest config uses `ts-jest` + `jsdom` environment.
- RTL uses `@testing-library/react`, `@testing-library/user-event` and `@testing-library/jest-dom`.
- Vite production build uses `terser` minification.

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
