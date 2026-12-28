#!/usr/bin/env bash
set -euo pipefail

mkdir -p .playwright-cli
playwright-cli close >/dev/null 2>&1 || true

playwright-cli open http://localhost:3000 >/dev/null
playwright-cli run-code "async (page) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.waitForSelector('[data-screen=\"title-hero\"]', { timeout: 10000 });
  await page.waitForTimeout(450);
  const info = await page.evaluate(() => {
    const img = document.querySelector('[data-screen=\"title-hero\"] img');
    const canvas = document.querySelector('canvas');
    const txt = document.body.innerText;
    return {
      imgLoaded: !!(img && img.complete && img.naturalWidth > 0),
      imgW: img?.naturalWidth || 0,
      imgH: img?.naturalHeight || 0,
      canvasHiddenOnTitle: canvas ? getComputedStyle(canvas).opacity === '0' : false,
      hasEnjehana: txt.includes('Enjehana'),
      hasBoka: txt.includes('Boka'),
      hasManomboka: txt.includes('Manomboka'),
      deskOverflow: document.documentElement.scrollWidth > window.innerWidth + 1 || document.documentElement.scrollHeight > window.innerHeight + 1,
    };
  });
  await page.screenshot({ path: '.playwright-cli/hero-title-desk.png', animations: 'disabled', timeout: 15000 });
  return info;
}"

# Verify clicking Manomboka reveals the live court!
playwright-cli run-code "async (page) => {
  await page.click('[data-start=\"true\"]');
  await page.waitForTimeout(450);
  const canvasVisible = await page.evaluate(() => {
    const canvas = document.querySelector('canvas');
    return canvas ? getComputedStyle(canvas).opacity !== '0' : false;
  });
  return { canvasVisibleAfterStart: canvasVisible, state: await page.evaluate(() => document.body.dataset.state) };
}"

# Mobile (390x844) title screen
playwright-cli run-code "async (page) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-screen=\"title-hero\"]', { timeout: 10000 });
  await page.waitForTimeout(450);
  const info = await page.evaluate(() => {
    const img = document.querySelector('[data-screen=\"title-hero\"] img');
    return {
      imgLoaded: !!(img && img.complete && img.naturalWidth > 0),
      mobileOverflow: document.documentElement.scrollWidth > window.innerWidth + 1 || document.documentElement.scrollHeight > window.innerHeight + 1,
    };
  });
  await page.screenshot({ path: '.playwright-cli/hero-title-mob.png', animations: 'disabled', timeout: 15000 });
  return info;
}"

playwright-cli console
playwright-cli close >/dev/null 2>&1 || true
