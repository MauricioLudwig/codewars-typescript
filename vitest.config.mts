import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['*-kyu/**/*.ts', '@@utils/**/*.ts', 'update-readme.ts'],
      exclude: ['**/*.test.ts', '**/*.data.ts']
    }
  }
});
