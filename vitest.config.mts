import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    isolate: false,
    include: ['**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['*-kyu/**/*.ts', '@@utils/**/*.ts', 'scripts/**/*.ts'],
      exclude: ['**/*.test.ts', '**/*.data.ts']
    }
  }
});
