import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";
// add plugin for code coverage
import istanbul from 'vite-plugin-istanbul';
import { twd } from 'twd-js/vite-plugin';

export default defineConfig({
  plugins: [
    tailwindcss(),
    reactRouter(),
    tsconfigPaths(),
    istanbul({
      include: 'app/**/*',
      exclude: ['node_modules', 'tests/', 'twd-tests/', 'public/'],
      extension: ['.ts', '.tsx'],
    }),
    twd({
      testFilePattern: '/**/*.twd.test.{ts,tsx}',
      rootSelector: '[data-testid="testing-page"]', // where screenDom searches, see app/routes/testing-page.tsx
      search: true, // filter box
      pace: true, // speed selector
    }),
  ],
  server: {
    warmup: {
      clientFiles: [
        './app/twd-tests/**/*.twd.test.{ts,tsx}',
        './app/root.tsx',
      ],
    },
  },
  optimizeDeps: {
    include: ['twd-js/bundled'],
  },
});
