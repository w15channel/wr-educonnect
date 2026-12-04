import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Testes unitários da lógica pura (sem UI): `npm test`.
export default defineConfig({
  resolve: {
    alias: {
      'npm:vitest@4.1.11': 'vitest',
      // Os handlers Deno usam o prefixo npm:. Nos testes o SDK é mockado;
      // esta resolução não altera o empacotamento nem substitui a homologação.
      'npm:@base44/sdk@0.8.31': '@base44/sdk',
      'npm:@base44/sdk@0.8.44': '@base44/sdk',
      'npm:@base44/sdk@0.8.54': '@base44/sdk',
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.js', 'base44/**/*.test.js', 'tests/**/*.test.js'],
  },
});