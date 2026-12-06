import { test } from '@playwright/test';
import { openSetup, finishSetup, answerSolo } from './setup';
const out='/tmp/claude-0/s/147097989675/scratchpad/shots/play-';
for (const g of ['game-show','castle-quest','match-three','googler','four-in-a-row','bubble-pop','bowling','question-tracker','territory']) {
  test(`play ${g}`, async ({ page }, info) => {
    test.setTimeout(60_000);
    await openSetup(page, '/games/'+(g==='castle-quest'?'board-game':g));
    await finishSetup(page);
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${out}${g}-${info.project.name}-a.png` });
    try { await answerSolo(page); await page.waitForTimeout(2500); } catch {}
    await page.screenshot({ path: `${out}${g}-${info.project.name}-b.png` });
  });
}
