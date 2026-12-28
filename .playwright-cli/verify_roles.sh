#!/usr/bin/env bash
set -euo pipefail

mkdir -p .playwright-cli
playwright-cli close >/dev/null 2>&1 || true

# --- DESKTOP (1280x720): Title screen + Role Boka play ---
playwright-cli open http://localhost:3000 >/dev/null
playwright-cli run-code "async (page) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.waitForSelector('[data-start=\"true\"]', { timeout: 10000 });
  await page.waitForTimeout(350);
  const info = await page.evaluate(() => {
    const txt = document.body.innerText;
    return {
      hasEnjehana: txt.includes('Enjehana'),
      hasBoka: txt.includes('Boka'),
      hasMisyBoka: txt.includes('Misy Boka'),
      hasTsyMisyBoka: txt.includes('Tsy misy Boka'),
      deskOverflow: document.documentElement.scrollWidth > window.innerWidth + 1 || document.documentElement.scrollHeight > window.innerHeight + 1,
    };
  });
  return info;
}"

# Extract title canvas + click Boka role & check title screen
playwright-cli run-code "async (page) => {
  await page.click('[data-role=\"boka\"]');
  await page.waitForTimeout(250);
  const res = await page.screenshot({ path: '.playwright-cli/role-title-desk.png', animations: 'disabled', timeout: 15000 }).then(() => 'ok').catch(() => 'skip');
  await page.click('[data-start=\"true\"]');
  await page.waitForTimeout(350);
  await page.keyboard.down('ArrowLeft');
  await page.waitForTimeout(300);
  await page.keyboard.up('ArrowLeft');
  await page.keyboard.down('ArrowDown');
  await page.waitForTimeout(450);
  await page.keyboard.up('ArrowDown');
  const url = await page.evaluate(() => document.querySelector('canvas').toDataURL('image/png'));
  return url;
}" > .playwright-cli/role_boka_play.txt

node -e "
const fs = require('fs');
const raw = fs.readFileSync('.playwright-cli/role_boka_play.txt', 'utf8');
const s = raw.indexOf('### Result\n') + '### Result\n'.length;
const e = raw.indexOf('\n### Ran Playwright code');
let data = raw.slice(s, e).trim();
if (data.startsWith('\"') && data.endsWith('\"')) data = JSON.parse(data);
fs.writeFileSync('.playwright-cli/role-boka-play.png', Buffer.from(data.split(',')[1], 'base64'));
"

# --- MOBILE (390x844): An-tanana + Role Enjehana ---
playwright-cli run-code "async (page) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-start=\"true\"]', { timeout: 10000 });
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const antanana = btns.find(b => b.innerText.includes('An-tanana'));
    if (antanana) antanana.click();
    const enjehana = document.querySelector('[data-role=\"enjehana\"]');
    if (enjehana) enjehana.click();
  });
  await page.waitForTimeout(300);
  const mobileOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1 || document.documentElement.scrollHeight > window.innerHeight + 1);
  await page.click('[data-start=\"true\"]');
  await page.waitForTimeout(800);
  const url = await page.evaluate(() => document.querySelector('canvas').toDataURL('image/png'));
  return JSON.stringify({ mobileOverflow, url });
}" > .playwright-cli/role_mob.txt

node -e "
const fs = require('fs');
const raw = fs.readFileSync('.playwright-cli/role_mob.txt', 'utf8');
const s = raw.indexOf('### Result\n') + '### Result\n'.length;
const e = raw.indexOf('\n### Ran Playwright code');
let payload = JSON.parse(JSON.parse(raw.slice(s, e).trim()));
console.log('MOBILE:', { mobileOverflow: payload.mobileOverflow });
fs.writeFileSync('.playwright-cli/role-mob-play.png', Buffer.from(payload.url.split(',')[1], 'base64'));
"

playwright-cli console
playwright-cli close >/dev/null 2>&1 || true
