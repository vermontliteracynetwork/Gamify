import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: '/home/user/Gamify/e2e/.scratch-bw', testMatch: 'drive.spec.ts', reporter: 'list', workers: 2,
  outputDir: '/tmp/claude-0/s/572011880455/scratchpad/bw/out',
  use: { baseURL: 'http://localhost:5215' },
  projects: [
    { name: 'ipad-portrait', use: { viewport: { width: 820, height: 1180 }, hasTouch: true } },
    { name: 'ipad-landscape', use: { viewport: { width: 1180, height: 820 }, hasTouch: true } },
    { name: 'laptop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'short-laptop', use: { viewport: { width: 1190, height: 540 } } },
  ],
});
