#!/usr/bin/env bash
set -euo pipefail

mkdir -p .playwright-cli
playwright-cli close >/dev/null 2>&1 || true

playwright-cli open http://localhost:3000 >/dev/null
playwright-cli run-code "async (page) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.waitForSelector('[data-start=\"true\"]', { timeout: 10000 });
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const sz2 = btns.find(b => b.getAttribute('aria-label')?.endsWith(' 2'));
    if (sz2) sz2.click();
    const roleBoka = document.querySelector('[data-role=\"boka\"]');
    if (roleBoka) roleBoka.click();
  });
  await page.click('[data-start=\"true\"]');
  // Let AI Enjehana rush past or get caught until gameover fires (max 12s)
  const res = await page.waitForSelector('[data-outcome]', { timeout: 15000 }).catch(() => null);
  await page.waitForTimeout(350);
  const outcome = await page.evaluate(() => {
    const el = document.querySelector('[data-outcome]');
    return el ? { outcome: el.getAttribute('data-outcome'), text: document.getElementById('gameover-title')?.textContent, cls: el.firstElementChild?.className } : null;
  });
  const url = await page.evaluate(() => document.querySelector('canvas').toDataURL('image/png'));
  return JSON.stringify({ found: !!res, outcome, url });
}" > .playwright-cli/end_anim.txt

node -e "
const fs = require('fs');
const raw = fs.readFileSync('.playwright-cli/end_anim.txt', 'utf8');
const s = raw.indexOf('### Result\n') + '### Result\n'.length;
const e = raw.indexOf('\n### Ran Playwright code');
let payload = JSON.parse(JSON.parse(raw.slice(s, e).trim()));
console.log('END_STATE:', { found: payload.found, outcome: payload.outcome });
fs.writeFileSync('.playwright-cli/end-anim-canvas.png', Buffer.from(payload.url.split(',')[1], 'base64'));
"

playwright-cli console
playwright-cli close >/dev/null 2>&1 || true
