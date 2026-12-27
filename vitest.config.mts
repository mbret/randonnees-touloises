import { fileURLToPath } from 'node:url'

import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  resolve: {
    tsconfigPaths: true,
    alias: {
      // `tsconfig.json` points `react` at `@types/react` so that the app builds
      // against a single copy of the types. That mapping has no runtime meaning,
      // and `tsconfigPaths` applies it here too, so anything rendering a
      // component resolves React to a package with no code in it.
      react: fileURLToPath(new URL('./node_modules/react', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    include: ['tests/int/**/*.int.spec.ts', 'tests/int/**/*.int.spec.tsx'],
  },
})
