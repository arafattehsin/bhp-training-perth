import { chromium } from 'playwright-core';
import { mkdir, mkdtemp, readFile, rename, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { startDesk } from '../../../../server.mjs';

const root = fileURLToPath(new URL('../../../../', import.meta.url));
const approved = JSON.parse(await readFile(join(root, 'approved/pickup.json'), 'utf8'));
const captures = join(root, 'captures');

async function readViews(page, stage, state, expectedStop) {
  const board = await page.locator('#board-stop').innerText();
  const pass = await page.locator('#pass-stop').innerText();
  const previousLine = page.locator('#previous-stop');
  const previous = await previousLine.isVisible() ? await previousLine.innerText() : '';
  const expectedPrevious = state === 'reassigned' ? 'Previously ' + approved.scheduledStop : '';
  const matches = board === expectedStop && pass === 'Board at ' + expectedStop && previous === expectedPrevious;
  const screenshot = state + '.png';
  await page.screenshot({ path: join(stage, screenshot), fullPage: true });
  return { state, board, pass, previous, expectedStop, expectedPrevious, matches, screenshot };
}

await mkdir(captures, { recursive: true });
const desk = await startDesk();
let browser;
try {
  browser = await chromium.launch({ channel: 'msedge', timeout: 15000 });
  const page = await browser.newPage({ viewport: { width: 1120, height: 760 }, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(desk.url);
  await page.locator('#board-stop').getByText(approved.scheduledStop, { exact: true }).waitFor();
  await page.evaluate(() => document.fonts.ready);
  const stage = await mkdtemp(join(captures, '.partial-'));
  const records = [await readViews(page, stage, 'scheduled', approved.scheduledStop)];

  await page.getByLabel('Reassign pickup to').selectOption({ label: approved.reassignedStop });
  await page.getByRole('button', { name: 'Move pickup' }).click();
  records.push(await readViews(page, stage, 'reassigned', approved.reassignedStop));

  await page.getByRole('button', { name: 'Reset trip' }).click();
  records.push(await readViews(page, stage, 'reset', approved.scheduledStop));
  if (errors.length) throw new Error(errors.join('\n'));

  await writeFile(join(stage, 'evidence.json'), JSON.stringify({ browser: 'Edge ' + browser.version(), records }, null, 2) + '\n');
  const run = join(captures, 'run-' + new Date().toISOString().replaceAll(':', '-') + '-' + basename(stage).slice(-6));
  await rename(stage, run);
  for (const row of records) console.log(row.state, row.matches ? 'MATCH' : 'MISMATCH', '|', row.board, '|', row.pass, '|', row.previous);
  console.log('Evidence: ' + join(run, 'evidence.json'));
} finally {
  await browser?.close();
  await desk.close();
}
