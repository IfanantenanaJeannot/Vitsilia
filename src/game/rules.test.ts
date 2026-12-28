import test from 'node:test';
import assert from 'node:assert/strict';
import {
  assignForwardDefenseTargets,
  checkBokaCapture,
  computeCourtLayout,
  findNearestDividerLine,
  getBokaLineCoord,
  getCaseIndex,
  getDifficultyParams,
  getLineSpanBounds,
  isBokaStrictlyOnWhiteLines,
  spawnCourtEntities,
  stepBokaOnLine,
  stepPlayerBokaOnLines,
} from './rules';
import type { BokaEntity, RunnerEntity } from './types';

function makeRunner(id: string, x: number, y: number): RunnerEntity {
  return {
    id,
    name: id,
    gender: 'boy',
    isPlayer: id === 'p',
    x,
    y,
    vx: 0,
    vy: 0,
    radius: 15,
    skinTone: '#8D5524',
    jerseyColor: '#D93829',
    dashTimer: 0,
    dashCooldown: 0,
    safe: false,
    caught: false,
    highestCase: 0,
    animPhase: 0,
    stumbleTimer: 0,
  };
}

function makeBoka(
  id: string,
  axis: 'cross' | 'spine',
  lineIndex: number,
  x: number,
  y: number,
  isPlayer = false
): BokaEntity {
  return {
    id,
    name: id,
    gender: 'boy',
    isPlayer,
    axis,
    lineIndex,
    targetLineIndex: null,
    targetSpine: false,
    retargetCooldown: 0,
    x,
    y,
    speedAlongLine: 0,
    radius: 16,
    skinTone: '#8D5524',
    dashTimer: 0,
    dashCooldown: 0,
    animPhase: 0,
    patrolDir: 1,
  };
}

test('computeCourtLayout creates 4 and 6 aligned cases with exact divider line coordinates', () => {
  const h4 = computeCourtLayout(4, 'horizontal');
  assert.equal(h4.lineCoords.length, 5);
  assert.equal(h4.lineCoords[0], h4.playX);
  assert.ok(Math.abs(h4.lineCoords[4] - (h4.playX + h4.playW)) < 0.001);

  const v6 = computeCourtLayout(6, 'vertical');
  assert.equal(v6.lineCoords.length, 7);
  assert.equal(v6.lineCoords[0], v6.playY + v6.playH);
  assert.ok(Math.abs(v6.lineCoords[6] - v6.playY) < 0.001);
});

test('spawnCourtEntities assigns player control based on role (enjehana vs boka)', () => {
  const layout = computeCourtLayout(4, 'horizontal');
  const asRunner = spawnCourtEntities(layout, 'enjehana', 3);
  assert.equal(asRunner.runners.filter((r) => r.isPlayer).length, 1);
  assert.equal(asRunner.bokas.filter((b) => b.isPlayer).length, 0);

  const asBoka = spawnCourtEntities(layout, 'boka', 3);
  assert.equal(asBoka.runners.filter((r) => r.isPlayer).length, 0);
  assert.equal(asBoka.bokas.filter((b) => b.isPlayer).length, 1);
});

test('Boka NEVER leaves its assigned vertical line on horizontal desktop court', () => {
  const layout = computeCourtLayout(4, 'horizontal');
  const { bokas } = spawnCourtEntities(layout, 'enjehana', 3);
  const targetRunner = makeRunner('p', layout.playX + layout.playW * 0.85, layout.playY + layout.playH * 0.9);
  const initialCross = bokas.map((b) =>
    b.axis === 'spine' ? layout.spineCoord : getBokaLineCoord(b.lineIndex, layout)
  );

  for (let i = 0; i < 120; i++) {
    for (const b of bokas) {
      stepBokaOnLine(b, [targetRunner], bokas, layout, 0.016);
    }
  }

  for (let i = 0; i < bokas.length; i++) {
    const b = bokas[i];
    if (b.axis === 'spine') {
      assert.equal(b.y, initialCross[i], 'Spine Boka drifted off the central horizontal line!');
    } else {
      assert.equal(b.x, initialCross[i], `Boka ${i} drifted off its vertical line!`);
      const bounds = getLineSpanBounds(layout, b.radius);
      assert.ok(b.y >= bounds.min && b.y <= bounds.max);
    }
  }
});

test('Boka NEVER leaves its assigned horizontal or central vertical spine line on mobile court', () => {
  const layout = computeCourtLayout(6, 'vertical');
  const { bokas } = spawnCourtEntities(layout, 'enjehana', 4);
  const targetRunner = makeRunner('p', layout.playX + layout.playW * 0.5, layout.playY + layout.playH * 0.15);
  const initialCross = bokas.map((b) =>
    b.axis === 'spine' ? layout.spineCoord : getBokaLineCoord(b.lineIndex, layout)
  );

  for (let i = 0; i < 120; i++) {
    for (const b of bokas) {
      stepBokaOnLine(b, [targetRunner], bokas, layout, 0.016);
    }
  }

  for (let i = 0; i < bokas.length; i++) {
    const b = bokas[i];
    if (b.axis === 'spine') {
      assert.equal(b.x, initialCross[i], 'Spine Boka drifted off the central vertical line!');
    } else {
      assert.equal(b.y, initialCross[i], `Boka ${i} drifted off its horizontal line!`);
      const bounds = getLineSpanBounds(layout, b.radius);
      assert.ok(b.x >= bounds.min && b.x <= bounds.max);
    }
  }
});

test('Spine Boka turns onto vertical cross line to intercept wide Enjehana and help teammate', () => {
  const layout = computeCourtLayout(4, 'horizontal');
  const bSpine = makeBoka('b_spine', 'spine', 2, layout.lineCoords[2], layout.spineCoord);
  const bLine3 = makeBoka('b_line3', 'cross', 3, layout.lineCoords[3], layout.playY + 35);
  // Wide Enjehana near bottom edge of line 3, far from bLine3 (top edge)!
  const wideRunner = makeRunner('r_wide', layout.lineCoords[3] - 12, layout.playY + layout.playH - 35);

  assignForwardDefenseTargets([bSpine, bLine3], [wideRunner], layout);
  assert.equal(bSpine.targetLineIndex, 3, 'Spine Boka should turn onto line 3 to help teammate intercept wide Enjehana');

  for (let step = 0; step < 300; step++) {
    stepBokaOnLine(bSpine, [wideRunner], [bSpine, bLine3], layout, 0.016);
    assert.ok(isBokaStrictlyOnWhiteLines(bSpine, layout), `Spine Boka left white lines at (${bSpine.x}, ${bSpine.y})`);
    if (bSpine.axis === 'cross' && bSpine.lineIndex === 3 && bSpine.targetLineIndex === null) break;
  }

  assert.equal(bSpine.axis, 'cross');
  assert.equal(bSpine.lineIndex, 3);
  assert.equal(bSpine.x, layout.lineCoords[3]);
});

test('Vertical cross-line Boka turns horizontally onto central spine line when unguarded to help catch runner', () => {
  const layout = computeCourtLayout(4, 'horizontal');
  const bLine2 = makeBoka('b_line2', 'cross', 2, layout.lineCoords[2], layout.playY + 60);
  // Runner is in case 1 right along the central spine line (far from line 2)
  const midRunner = makeRunner('r_mid', layout.lineCoords[1] - 40, layout.spineCoord);

  assignForwardDefenseTargets([bLine2], [midRunner], layout);
  assert.equal(bLine2.targetSpine, true, 'Cross-line Boka should switch onto unguarded spine line to intercept');

  for (let step = 0; step < 200; step++) {
    stepBokaOnLine(bLine2, [midRunner], [bLine2], layout, 0.016);
    assert.ok(isBokaStrictlyOnWhiteLines(bLine2, layout), `Boka left white lines at (${bLine2.x}, ${bLine2.y})`);
    if (bLine2.axis === 'spine') break;
  }

  assert.equal(bLine2.axis, 'spine');
  assert.equal(bLine2.y, layout.spineCoord);
});

test('Player-controlled Boka turns cleanly between horizontal spine and vertical cross lines at intersections', () => {
  const layout = computeCourtLayout(4, 'horizontal');
  const playerBoka = makeBoka('b_player', 'spine', 2, layout.lineCoords[2] - 8, layout.spineCoord, true);

  // Move vertically (down) near intersection with line 2 -> turns cleanly onto vertical line 2!
  for (let i = 0; i < 20; i++) {
    stepPlayerBokaOnLines(playerBoka, 0, 1, layout, 0.016);
    assert.ok(isBokaStrictlyOnWhiteLines(playerBoka, layout), `Player Boka left white lines at (${playerBoka.x}, ${playerBoka.y})`);
  }
  assert.equal(playerBoka.axis, 'cross');
  assert.equal(playerBoka.lineIndex, 2);
  assert.equal(playerBoka.x, layout.lineCoords[2]);

  // Now press right (horizontal) -> slides back to spine intersection and turns onto horizontal spine!
  for (let i = 0; i < 45; i++) {
    stepPlayerBokaOnLines(playerBoka, 1, 0, layout, 0.016);
    assert.ok(isBokaStrictlyOnWhiteLines(playerBoka, layout), `Player Boka left white lines at (${playerBoka.x}, ${playerBoka.y})`);
  }
  assert.equal(playerBoka.axis, 'spine');
  assert.equal(playerBoka.y, layout.spineCoord);
  assert.ok(playerBoka.x > layout.lineCoords[2] + 30);
});

test('Boka on line 1 relocates strictly along white lines via spine to block line 4 when Enjehana passes line 1', () => {
  const layout = computeCourtLayout(4, 'horizontal');
  const b1 = makeBoka('b_line1', 'cross', 1, getBokaLineCoord(1, layout), layout.playY + 60);
  const escaping = makeRunner('r_esc', layout.lineCoords[3] + 20, layout.playY + 120);

  assignForwardDefenseTargets([b1], [escaping], layout);
  assert.equal(b1.targetLineIndex, 4, 'Boka behind runner should target final line 4 ahead of Enjehana');

  for (let step = 0; step < 400; step++) {
    stepBokaOnLine(b1, [escaping], [b1], layout, 0.016);
    assert.ok(isBokaStrictlyOnWhiteLines(b1, layout), `Boka left white lines at (${b1.x}, ${b1.y}) on tick ${step}`);
    if (b1.targetLineIndex === null && b1.lineIndex === 4) break;
  }

  assert.equal(b1.lineIndex, 4, 'Boka should arrive at line 4 to defend FAHATONGAVANA');
  assert.equal(b1.axis, 'cross');
  assert.equal(b1.x, getBokaLineCoord(4, layout));
});

test('Boka on line 1 rushes to unguarded line 4 when even ONE Enjehana slips past line 1', () => {
  const layout = computeCourtLayout(4, 'horizontal');
  const b1 = makeBoka('b_line1', 'cross', 1, getBokaLineCoord(1, layout), layout.playY + 80);
  const waitingAtStart = makeRunner('r_wait', layout.playX - 24, layout.playY + 120);
  const breakaway = makeRunner('r_fast', layout.lineCoords[1] + 40, layout.playY + 200);

  assignForwardDefenseTargets([b1], [waitingAtStart, breakaway], layout);
  assert.equal(b1.targetLineIndex, 4, 'Boka should move to protect unguarded line 4 as soon as one Enjehana passes line 1');

  for (let step = 0; step < 400; step++) {
    stepBokaOnLine(b1, [waitingAtStart, breakaway], [b1], layout, 0.016);
    assert.ok(isBokaStrictlyOnWhiteLines(b1, layout), `Boka left white lines at (${b1.x}, ${b1.y}) on tick ${step}`);
    if (b1.targetLineIndex === null && b1.lineIndex === 4) break;
  }

  assert.equal(b1.lineIndex, 4);
  assert.equal(b1.axis, 'cross');
  assert.equal(b1.x, getBokaLineCoord(4, layout));
});

test('findNearestDividerLine snaps captured runner to closest interior white line', () => {
  const layout = computeCourtLayout(4, 'horizontal');
  const nearLine2 = layout.lineCoords[2] + 12;
  assert.equal(findNearestDividerLine(nearLine2, layout.playY + 100, layout), 2);
});

test('getCaseIndex and checkBokaCapture behave accurately', () => {
  const layout = computeCourtLayout(4, 'horizontal');
  assert.equal(getCaseIndex(layout.playX - 10, layout.playY + 50, layout), 0);
  assert.equal(getCaseIndex(layout.playX + 10, layout.playY + 50, layout), 1);
  assert.equal(getCaseIndex(layout.playX + layout.playW + 10, layout.playY + 50, layout), 4 + 1);

  const lineX = getBokaLineCoord(1, layout);
  const r = makeRunner('p', lineX + 8, layout.playY + 120);
  const b = makeBoka('b0', 'cross', 1, lineX, layout.playY + 120);
  assert.equal(checkBokaCapture(r, b), true);
});

test('getDifficultyParams orders Mora, Antonony, and Sarotra and scales Boka AI strictly on white lines', () => {
  const mora = getDifficultyParams('mora');
  const antonony = getDifficultyParams('antonony');
  const sarotra = getDifficultyParams('sarotra');

  assert.ok(mora.roundDuration > antonony.roundDuration && antonony.roundDuration > sarotra.roundDuration);
  assert.ok(mora.bokaSpeedMult < antonony.bokaSpeedMult && antonony.bokaSpeedMult < sarotra.bokaSpeedMult);
  assert.ok(mora.bokaRelocateMult < antonony.bokaRelocateMult && antonony.bokaRelocateMult < sarotra.bokaRelocateMult);
  assert.ok(mora.runnerAiSpeedMult < antonony.runnerAiSpeedMult && antonony.runnerAiSpeedMult < sarotra.runnerAiSpeedMult);
  assert.ok(mora.bokaRetargetCooldown > antonony.bokaRetargetCooldown && antonony.bokaRetargetCooldown > sarotra.bokaRetargetCooldown);
  assert.ok(mora.scoreMult < antonony.scoreMult && antonony.scoreMult < sarotra.scoreMult);

  const layout = computeCourtLayout(4, 'horizontal');
  // Voluntary spine assist disabled in Mora, enabled in Sarotra
  const bMora = makeBoka('bm', 'cross', 2, layout.lineCoords[2], layout.playY + 60);
  const bSarotra = makeBoka('bs', 'cross', 2, layout.lineCoords[2], layout.playY + 60);
  const midRunner = makeRunner('r_mid', layout.lineCoords[1] - 40, layout.spineCoord);

  assignForwardDefenseTargets([bMora], [midRunner], layout, 'mora');
  assert.equal(bMora.targetSpine, false, 'Mora should skip voluntary cross->spine assist');

  assignForwardDefenseTargets([bSarotra], [midRunner], layout, 'sarotra');
  assert.equal(bSarotra.targetSpine, true, 'Sarotra should perform voluntary cross->spine assist');

  // Sarotra Boka moves strictly further along its white line than Mora in the same time
  const guardMora = makeBoka('gm', 'cross', 1, layout.lineCoords[1], layout.playY + 50);
  const guardSarotra = makeBoka('gs', 'cross', 1, layout.lineCoords[1], layout.playY + 50);
  const target = makeRunner('r_low', layout.lineCoords[1] + 5, layout.playY + layout.playH - 40);

  for (let i = 0; i < 20; i++) {
    stepBokaOnLine(guardMora, [target], [guardMora], layout, 0.016, 'mora');
    stepBokaOnLine(guardSarotra, [target], [guardSarotra], layout, 0.016, 'sarotra');
    assert.ok(isBokaStrictlyOnWhiteLines(guardMora, layout));
    assert.ok(isBokaStrictlyOnWhiteLines(guardSarotra, layout));
  }

  assert.ok(guardSarotra.y > guardMora.y + 10, 'Sarotra Boka should cover noticeably more distance than Mora');
});
