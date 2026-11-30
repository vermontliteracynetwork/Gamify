import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { execSync } from 'node:child_process';

// The commit this build is made from, so every GitHub link on the owner's
// to-do lists opens a file that exists in this exact version (owner,
// 2026-11-30: "make sure they are always right"). Vercel gives the commit;
// a local build asks git; 'main' only if neither answers.
const gitRef = (() => {
  if (process.env.VERCEL_GIT_COMMIT_SHA) return process.env.VERCEL_GIT_COMMIT_SHA;
  try { return execSync('git rev-parse HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return 'main'; }
})();

export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: { __GIT_REF__: JSON.stringify(gitRef) },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.ts'],
  },
});
