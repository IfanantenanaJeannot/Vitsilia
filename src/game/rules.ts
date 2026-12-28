import {
  BokaEntity,
  CaseCount,
  CourtLayout,
  Difficulty,
  PlayerRole,
  RunnerEntity,
  TeamSize,
} from './types';

export const ROUND_DURATION_BOKA = 75;
export const RUNNER_SPEED = 185;
export const RUNNER_DASH_SPEED = 365;
export const RUNNER_DASH_DURATION = 0.22;
export const RUNNER_DASH_COOLDOWN = 1.65;
export const BOKA_LINE_SPEED = 158;
export const BOKA_PLAYER_SPEED = 198;
export const BOKA_DASH_SPEED = 370;
export const BOKA_RELOCATE_SPEED = 205;
export const BOKA_PATROL_SPEED = 88;
export const BOKA_TURN_WINDOW = 28;
export const BOKA_RETARGET_COOLDOWN = 1.15;
export const PLAYER_RADIUS = 15;
export const BOKA_RADIUS = 16;

export const SCORE_CASE_CROSS = 10;
export const SCORE_FINISH = 50;
export const SCORE_BOKA_CATCH = 50;

export interface DifficultyParams {
  roundDuration: number;
  bokaSpeedMult: number;
  bokaRelocateMult: number;
  bokaAssistEnabled: boolean;
  bokaRetargetCooldown: number;
  runnerAiSpeedMult: number;
  runnerAiDodgeRadius: number;
  scoreMult: number;
}

/**
 * Returns balanced difficulty scaling parameters for Mora (easy), Antonony (medium), and Sarotra (hard).
 * All difficulties preserve the strict white-line invariant for Bokas.
 */
export function getDifficultyParams(difficulty: Difficulty = 'antonony'): DifficultyParams {
  switch (difficulty) {
    case 'mora':
      return {
        roundDuration: 90,
        bokaSpeedMult: 0.78,
        bokaRelocateMult: 0.8,
        bokaAssistEnabled: false,
        bokaRetargetCooldown: 2.0,
        runnerAiSpeedMult: 0.54,
        runnerAiDodgeRadius: 62,
        scoreMult: 1.0,
      };
    case 'sarotra':
      return {
        roundDuration: 60,
        bokaSpeedMult: 1.24,
        bokaRelocateMult: 1.28,
        bokaAssistEnabled: true,
        bokaRetargetCooldown: 0.65,
        runnerAiSpeedMult: 0.84,
        runnerAiDodgeRadius: 118,
        scoreMult: 1.5,
      };
    case 'antonony':
    default:
      return {
        roundDuration: ROUND_DURATION_BOKA,
        bokaSpeedMult: 1.0,
        bokaRelocateMult: 1.0,
        bokaAssistEnabled: true,
        bokaRetargetCooldown: BOKA_RETARGET_COOLDOWN,
        runnerAiSpeedMult: 0.66,
        runnerAiDodgeRadius: 86,
        scoreMult: 1.2,
      };
  }
}

export const MALAGASY_GIRLS = ['Lova', 'Soa', 'Mino', 'Tiana', 'Koloina'];
export const MALAGASY_BOYS = ['Haja', 'Rivo', 'Fetra', 'Tojo', 'Ny Aina'];
export const SKIN_TONES = ['#8D5524', '#A46838', '#C68642', '#70411E', '#B5743F'];

/**
 * Computes exact V1.0 rectangular court layout (FIAINGANA -> cases -> FAHATONGAVANA)
 * with explicit `lineCoords` and `spineCoord` representing the white lines that Bokas never leave.
 */
export function computeCourtLayout(
  cases: CaseCount,
  orientation: 'horizontal' | 'vertical'
): CourtLayout {
  if (orientation === 'vertical') {
    const worldW = 460;
    const worldH = 740;
    const courtW = 364;
    const courtH = cases === 6 ? 512 : 478;
    const courtX = (worldW - courtW) / 2;
    const courtY = 128;
    const startSize = 54;
    const finishSize = 58;
    const playX = courtX;
    const playW = courtW;
    const playY = courtY + finishSize;
    const playH = courtH - startSize - finishSize;
    const caseSize = playH / cases;
    const lineCoords: number[] = [];
    for (let i = 0; i <= cases; i++) {
      // Bottom (FIAINGANA border) is i=0; top (FAHATONGAVANA border) is i=cases
      lineCoords.push(playY + playH - i * caseSize);
    }
    return {
      orientation,
      worldW,
      worldH,
      courtX,
      courtY,
      courtW,
      courtH,
      playX,
      playY,
      playW,
      playH,
      caseSize,
      cases,
      startSize,
      finishSize,
      lineCoords,
      spineCoord: playX + playW * 0.5,
    };
  }

  const worldW = 1040;
  const worldH = 580;
  const courtW = 884;
  const courtH = 304;
  const courtX = (worldW - courtW) / 2;
  const courtY = 166;
  const startSize = 82;
  const finishSize = 86;
  const playX = courtX + startSize;
  const playY = courtY;
  const playW = courtW - startSize - finishSize;
  const playH = courtH;
  const caseSize = playW / cases;
  const lineCoords: number[] = [];
  for (let i = 0; i <= cases; i++) {
    // Left (FIAINGANA border) is i=0; right (FAHATONGAVANA border) is i=cases
    lineCoords.push(playX + i * caseSize);
  }
  return {
    orientation,
    worldW,
    worldH,
    courtX,
    courtY,
    courtW,
    courtH,
    playX,
    playY,
    playW,
    playH,
    caseSize,
    cases,
    startSize,
    finishSize,
    lineCoords,
    spineCoord: playY + playH * 0.5,
  };
}

/**
 * Returns the exact case index (1..cases) for a point, 0 in FIAINGANA, cases+1 in FAHATONGAVANA.
 */
export function getCaseIndex(x: number, y: number, layout: CourtLayout): number {
  if (layout.orientation === 'horizontal') {
    if (x < layout.playX) return 0;
    if (x >= layout.playX + layout.playW) return layout.cases + 1;
    return Math.min(layout.cases, Math.floor((x - layout.playX) / layout.caseSize) + 1);
  }
  const bottom = layout.playY + layout.playH;
  if (y > bottom) return 0;
  if (y <= layout.playY) return layout.cases + 1;
  return Math.min(layout.cases, Math.floor((bottom - y) / layout.caseSize) + 1);
}

export function isInsideFinishZone(x: number, y: number, layout: CourtLayout): boolean {
  if (layout.orientation === 'horizontal') {
    return x >= layout.playX + layout.playW + 4;
  }
  return y <= layout.playY - 4;
}

/**
 * Returns the clamped min/max lateral bounds along a cross divider line so Bokas stay inside the court border.
 */
export function getLineSpanBounds(layout: CourtLayout, radius = BOKA_RADIUS): { min: number; max: number } {
  const pad = radius + 6;
  if (layout.orientation === 'horizontal') {
    return { min: layout.playY + pad, max: layout.playY + layout.playH - pad };
  }
  return { min: layout.playX + pad, max: layout.playX + layout.playW - pad };
}

/**
 * Returns the clamped forward/backward bounds along the central spine line connecting FIAINGANA to FAHATONGAVANA.
 */
export function getSpineSpanBounds(layout: CourtLayout, radius = BOKA_RADIUS): { min: number; max: number } {
  const pad = radius + 6;
  if (layout.orientation === 'horizontal') {
    return { min: layout.playX + pad, max: layout.playX + layout.playW };
  }
  return { min: layout.playY, max: layout.playY + layout.playH - pad };
}

/**
 * Returns the exact coordinate of a Boka's assigned divider line (NEVER leaves it!).
 */
export function getBokaLineCoord(lineIndex: number, layout: CourtLayout): number {
  const safeIdx = Math.max(0, Math.min(layout.cases, Math.round(lineIndex)));
  return layout.lineCoords[safeIdx];
}

/**
 * Returns true iff the Boka sits strictly on a white divider line (`0..cases`) OR the central spine line.
 */
export function isBokaStrictlyOnWhiteLines(boka: BokaEntity, layout: CourtLayout, eps = 0.01): boolean {
  const isH = layout.orientation === 'horizontal';
  const crossCoord = isH ? boka.x : boka.y;
  const spineCheck = isH ? boka.y : boka.x;
  const onCross = layout.lineCoords.some((c) => Math.abs(crossCoord - c) <= eps);
  const onSpine = Math.abs(spineCheck - layout.spineCoord) <= eps;
  return onCross || onSpine;
}

/**
 * Finds the nearest playable divider line index (1..cases) to a position on the court.
 */
export function findNearestDividerLine(x: number, y: number, layout: CourtLayout, includeFinish = false): number {
  const maxIdx = includeFinish ? layout.cases : Math.max(1, layout.cases - 1);
  let bestIdx = 1;
  let bestDist = Infinity;
  const pos = layout.orientation === 'horizontal' ? x : y;
  for (let i = 1; i <= maxIdx; i++) {
    const d = Math.abs(pos - layout.lineCoords[i]);
    if (d < bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  }
  return bestIdx;
}

/**
 * Cooperative white-line grid AI coordinator:
 * - Cross-line Bokas whose line is passed by an active Enjehana relocate strictly via the central spine
 *   to block unguarded lines ahead (prioritizing the final line `cases` before FAHATONGAVANA).
 * - Spine Bokas can switch direction at intersections (`spine -> cross`) to block an escaping Enjehana
 *   or help another Boka defending a threatened divider line!
 * - Cross-line Bokas can also switch onto the central spine (`cross -> spine`) if nobody guards the spine
 *   and an active Enjehana is pushing through the middle far from their divider line.
 */
export function assignForwardDefenseTargets(
  bokas: BokaEntity[],
  runners: RunnerEntity[],
  layout: CourtLayout,
  difficulty: Difficulty = 'antonony'
): void {
  const params = getDifficultyParams(difficulty);
  const activeRunners = runners.filter((r) => !r.safe && !r.caught);
  if (activeRunners.length === 0) {
    for (const b of bokas) {
      if (!b.isPlayer) {
        b.targetLineIndex = null;
        b.targetSpine = false;
      }
    }
    return;
  }

  const isH = layout.orientation === 'horizontal';
  // Progress toward FAHATONGAVANA (larger = closer to finish)
  const runnerProgress = (r: RunnerEntity) => (isH ? r.x : -r.y);
  const lineProgress = (idx: number) => (isH ? layout.lineCoords[idx] : -layout.lineCoords[idx]);
  const distToSpine = (r: RunnerEntity) => Math.abs((isH ? r.y : r.x) - layout.spineCoord);

  const minRunnerProg = Math.min(...activeRunners.map(runnerProgress));
  const maxRunnerProg = Math.max(...activeRunners.map(runnerProgress));

  // Track which divider lines (1..cases) are currently guarded or targeted
  const claimedLines = new Set<number>();
  let spineCount = 0;
  for (const b of bokas) {
    if (b.targetSpine) {
      spineCount++;
    } else if (b.targetLineIndex !== null) {
      claimedLines.add(b.targetLineIndex);
    } else if (b.axis === 'cross') {
      claimedLines.add(b.lineIndex);
    } else if (b.axis === 'spine') {
      spineCount++;
    }
  }

  // Candidate lines strictly ahead of the leading runner (closest to finish prioritized first!)
  const aheadLines: number[] = [];
  for (let i = layout.cases; i >= 1; i--) {
    if (lineProgress(i) > maxRunnerProg - 6) aheadLines.push(i);
  }

  // 1) Cross-line Bokas ordered from furthest behind (closest to FIAINGANA) to furthest ahead
  const crossCandidates = bokas
    .filter((b) => !b.isPlayer && b.axis === 'cross' && b.targetLineIndex === null && !b.targetSpine)
    .sort((a, b) => lineProgress(a.lineIndex) - lineProgress(b.lineIndex));

  for (const b of crossCandidates) {
    const bProg = lineProgress(b.lineIndex);
    const behindAllRunners = bProg < minRunnerProg - 14;
    const behindLeadRunner = bProg < maxRunnerProg - 14;

    if (behindAllRunners || (params.bokaAssistEnabled && behindLeadRunner)) {
      // Pick the furthest unguarded line ahead of the leading runner (preferring line `cases` / FAHATONGAVANA!)
      let chosen: number | null = null;
      for (const lineIdx of aheadLines) {
        if (!claimedLines.has(lineIdx)) {
          chosen = lineIdx;
          break;
        }
      }

      // If every line ahead already has a guard, double up on `cases` when ALL runners passed this line
      if (chosen === null && behindAllRunners && aheadLines.length > 0 && b.lineIndex !== layout.cases) {
        chosen = layout.cases;
      }

      if (chosen !== null && chosen !== b.lineIndex) {
        claimedLines.delete(b.lineIndex);
        claimedLines.add(chosen);
        b.targetLineIndex = chosen;
        b.targetSpine = false;
        continue;
      }
    }

    // Cooperative assist: if nobody guards the central spine line and this Boka's line has no immediate threat,
    // allow it to turn onto the horizontal/vertical spine line to help intercept along the middle!
    if (params.bokaAssistEnabled && b.retargetCooldown <= 0 && spineCount === 0 && !behindAllRunners) {
      const myLineCoord = getBokaLineCoord(b.lineIndex, layout);
      const nearestOnMyLine = Math.min(
        ...activeRunners.map((r) => Math.abs((isH ? r.x : r.y) - myLineCoord))
      );
      const runnerOnSpine = activeRunners.some((r) => distToSpine(r) < 38);
      if (runnerOnSpine && nearestOnMyLine > 52) {
        claimedLines.delete(b.lineIndex);
        spineCount++;
        b.targetSpine = true;
        b.targetLineIndex = null;
      }
    }
  }

  // 2) Spine Bokas turning onto cross divider lines (`spine -> cross`) to intercept or help another Boka!
  if (!params.bokaAssistEnabled) return;
  const spineCandidates = bokas.filter(
    (b) => !b.isPlayer && b.axis === 'spine' && b.targetLineIndex === null && !b.targetSpine && b.retargetCooldown <= 0
  );

  for (const b of spineCandidates) {
    // Score each divider line (1..cases) for whether a spine Boka should turn onto it to intercept / assist
    let bestLine: number | null = null;
    let bestUrgency = 0;

    for (let lineIdx = 1; lineIdx <= layout.cases; lineIdx++) {
      const coord = layout.lineCoords[lineIdx];
      let lineUrgency = 0;

      for (const r of activeRunners) {
        const rCrossDist = Math.abs((isH ? r.x : r.y) - coord);
        const rLateralDist = distToSpine(r);
        // Only worth turning off the spine if a runner is moving wide near this divider line
        if (rLateralDist < 42 || rCrossDist > layout.caseSize * 0.65) continue;

        const defendersOnLine = bokas.filter(
          (other) => other.id !== b.id && other.axis === 'cross' && other.lineIndex === lineIdx && other.targetLineIndex === null && !other.targetSpine
        );

        let urgency = (layout.caseSize * 0.65 - rCrossDist) * 1.1 + rLateralDist * 0.65;
        if (defendersOnLine.length === 0) {
          // Completely unguarded divider line near a wide Enjehana!
          urgency += 55 + (lineIdx === layout.cases ? 35 : 0);
        } else {
          // Another Boka is on this line — help if that teammate is far from the runner on the lateral axis!
          const rAlong = isH ? r.y : r.x;
          const closestDefDist = Math.min(
            ...defendersOnLine.map((d) => Math.abs((isH ? d.y : d.x) - rAlong))
          );
          if (closestDefDist > 68) {
            urgency += (closestDefDist - 68) * 1.2 + 24;
          } else {
            urgency = 0;
          }
        }

        if (urgency > lineUrgency) lineUrgency = urgency;
      }

      if (lineUrgency > bestUrgency) {
        bestUrgency = lineUrgency;
        bestLine = lineIdx;
      }
    }

    // Turn onto the cross divider line if genuinely urgent
    if (bestLine !== null && bestUrgency >= 72) {
      b.targetLineIndex = bestLine;
      b.targetSpine = false;
      claimedLines.add(bestLine);
      spineCount = Math.max(0, spineCount - 1);
    }
  }
}

/**
 * Core line-locked Boka AI step:
 * Every Boka NEVER leaves the white court lines!
 * - Guarding a cross divider line: locked strictly to `lineCoords[lineIndex]`.
 * - Guarding the central spine line: locked strictly to `spineCoord`, moving avant/arrière.
 * - Switching to the central spine (`targetSpine === true`): slide along cross line to `(lineCoord, spineCoord)`, then switch to `axis = 'spine'`.
 * - Turning to a cross divider line (`targetLineIndex !== null`): slide along current cross line to spine if needed, sprint along spine to `lineCoords[targetLineIndex]`, then turn onto that cross divider line!
 */
export function stepBokaOnLine(
  boka: BokaEntity,
  runners: RunnerEntity[],
  allBokas: BokaEntity[],
  layout: CourtLayout,
  dt: number,
  difficulty: Difficulty = 'antonony'
): void {
  const params = getDifficultyParams(difficulty);
  const lineSpeed = BOKA_LINE_SPEED * params.bokaSpeedMult;
  const relocateSpeed = BOKA_RELOCATE_SPEED * params.bokaRelocateMult;
  const patrolSpeed = BOKA_PATROL_SPEED * params.bokaSpeedMult;
  const retargetCooldown = params.bokaRetargetCooldown;
  const isH = layout.orientation === 'horizontal';
  if (boka.retargetCooldown > 0) {
    boka.retargetCooldown = Math.max(0, boka.retargetCooldown - dt);
  }

  // --- MODE 0: Voluntary switch from cross divider line onto central spine line ---
  if (boka.targetSpine && boka.axis === 'cross') {
    const fixedCoord = getBokaLineCoord(boka.lineIndex, layout);
    const currentAlong = isH ? boka.y : boka.x;
    const destAlong = layout.spineCoord;
    const delta = destAlong - currentAlong;
    const step = relocateSpeed * dt;

    if (Math.abs(delta) <= step) {
      if (isH) {
        boka.x = fixedCoord;
        boka.y = destAlong;
      } else {
        boka.x = destAlong;
        boka.y = fixedCoord;
      }
      boka.axis = 'spine';
      boka.targetSpine = false;
      boka.retargetCooldown = retargetCooldown;
      boka.speedAlongLine = lineSpeed;
    } else {
      const dir = delta > 0 ? 1 : -1;
      const nextAlong = currentAlong + dir * step;
      if (isH) {
        boka.x = fixedCoord;
        boka.y = nextAlong;
      } else {
        boka.x = nextAlong;
        boka.y = fixedCoord;
      }
      boka.speedAlongLine = dir * relocateSpeed;
    }
    return;
  }

  // --- MODE 1: On-line transit to a target divider line via the central spine line ---
  if (boka.targetLineIndex !== null) {
    const targetIdx = Math.max(1, Math.min(layout.cases, boka.targetLineIndex));
    const targetCoord = layout.lineCoords[targetIdx];

    if (boka.axis === 'cross') {
      // Phase A: Slide strictly along current cross line toward the central spine intersection
      const fixedCoord = getBokaLineCoord(boka.lineIndex, layout);
      const currentAlong = isH ? boka.y : boka.x;
      const destAlong = layout.spineCoord;
      const delta = destAlong - currentAlong;
      const step = relocateSpeed * dt;

      if (Math.abs(delta) <= step) {
        if (isH) {
          boka.x = fixedCoord;
          boka.y = destAlong;
        } else {
          boka.x = destAlong;
          boka.y = fixedCoord;
        }
        boka.axis = 'spine';
        boka.speedAlongLine = relocateSpeed;
      } else {
        const dir = delta > 0 ? 1 : -1;
        const nextAlong = currentAlong + dir * step;
        if (isH) {
          boka.x = fixedCoord;
          boka.y = nextAlong;
        } else {
          boka.x = nextAlong;
          boka.y = fixedCoord;
        }
        boka.speedAlongLine = dir * relocateSpeed;
      }
      return;
    }

    // Phase B: Sprint strictly along the central spine line toward targetCoord!
    const currentAlong = isH ? boka.x : boka.y;
    const delta = targetCoord - currentAlong;
    const step = relocateSpeed * dt;

    if (Math.abs(delta) <= step) {
      if (isH) {
        boka.x = targetCoord;
        boka.y = layout.spineCoord;
      } else {
        boka.x = layout.spineCoord;
        boka.y = targetCoord;
      }
      boka.lineIndex = targetIdx;
      boka.axis = 'cross';
      boka.targetLineIndex = null;
      boka.retargetCooldown = retargetCooldown;
      boka.speedAlongLine = lineSpeed;
    } else {
      const dir = delta > 0 ? 1 : -1;
      const nextAlong = currentAlong + dir * step;
      if (isH) {
        boka.x = nextAlong;
        boka.y = layout.spineCoord;
      } else {
        boka.x = layout.spineCoord;
        boka.y = nextAlong;
      }
      boka.speedAlongLine = dir * relocateSpeed;
    }
    return;
  }

  // --- MODE 2: Normal active defense / patrol strictly locked on assigned line ---
  const isSpine = boka.axis === 'spine';
  const movesAlongX = (isH && isSpine) || (!isH && !isSpine);
  const fixedCoord = isSpine ? layout.spineCoord : getBokaLineCoord(boka.lineIndex, layout);
  const { min, max } = isSpine
    ? getSpineSpanBounds(layout, boka.radius)
    : getLineSpanBounds(layout, boka.radius);

  // Lock perpendicular axis strictly onto the line!
  if (movesAlongX) boka.y = fixedCoord;
  else boka.x = fixedCoord;

  const currentAlong = movesAlongX ? boka.x : boka.y;

  // Choose target coordinate along the line based on nearest active runner
  const activeRunners = runners.filter((r) => !r.safe && !r.caught);
  let targetAlong: number | null = null;
  let bestScore = Infinity;

  for (const r of activeRunners) {
    const rCross = movesAlongX ? r.y : r.x;
    const rAlong = movesAlongX ? r.x : r.y;
    const distFromLine = Math.abs(rCross - fixedCoord);
    const distAlong = Math.abs(rAlong - currentAlong);
    const score = distFromLine * (isSpine ? 1.5 : 2.2) + distAlong * 0.45;
    if (score < bestScore) {
      bestScore = score;
      targetAlong = rAlong;
    }
  }

  let nextAlong = currentAlong;
  if (targetAlong !== null) {
    let repulse = 0;
    for (const other of allBokas) {
      if (other.id === boka.id) continue;
      if (other.axis === boka.axis && !other.targetLineIndex && !other.targetSpine) {
        if (!isSpine && other.lineIndex !== boka.lineIndex) continue;
        const otherAlong = movesAlongX ? other.x : other.y;
        const diff = currentAlong - otherAlong;
        if (Math.abs(diff) < 58) {
          repulse += (diff >= 0 ? 1 : -1) * (58 - Math.abs(diff)) * 0.72;
        }
      } else {
        // Cross-axis intersection spacing: don't stack on top of a teammate or player Boka at an intersection!
        const dist = Math.hypot(boka.x - other.x, boka.y - other.y);
        if (dist < 48) {
          const otherAlong = movesAlongX ? other.x : other.y;
          const diff = currentAlong - otherAlong;
          repulse += (diff >= 0 ? 1 : -1) * (48 - dist) * 1.1;
        }
      }
    }

    const desired = Math.max(min, Math.min(max, targetAlong + repulse));
    const delta = desired - currentAlong;
    const maxSpeed = isSpine ? lineSpeed * 1.05 : lineSpeed;
    const step = maxSpeed * dt;
    if (Math.abs(delta) <= step) {
      nextAlong = desired;
      boka.speedAlongLine = delta / Math.max(dt, 0.001);
    } else {
      const dir = delta > 0 ? 1 : -1;
      nextAlong = currentAlong + dir * step;
      boka.speedAlongLine = dir * maxSpeed;
    }
  } else {
    nextAlong = currentAlong + boka.patrolDir * patrolSpeed * dt;
    if (nextAlong <= min) {
      nextAlong = min;
      boka.patrolDir = 1;
    } else if (nextAlong >= max) {
      nextAlong = max;
      boka.patrolDir = -1;
    }
    boka.speedAlongLine = boka.patrolDir * patrolSpeed;
  }

  nextAlong = Math.max(min, Math.min(max, nextAlong));
  if (movesAlongX) {
    boka.x = nextAlong;
    boka.y = fixedCoord;
  } else {
    boka.y = nextAlong;
    boka.x = fixedCoord;
  }
}

/**
 * Player-controlled Boka movement strictly along the white lines (`cross` lines 1..cases & central `spine` line).
 * Allows effortless turning between vertical and horizontal directions at intersections `(lineCoords[i], spineCoord)`.
 */
export function stepPlayerBokaOnLines(
  boka: BokaEntity,
  ix: number,
  iy: number,
  layout: CourtLayout,
  dt: number
): void {
  const isH = layout.orientation === 'horizontal';
  const speed = boka.dashTimer > 0 ? BOKA_DASH_SPEED : BOKA_PLAYER_SPEED;
  const spineInput = isH ? ix : iy;
  const crossInput = isH ? iy : ix;
  const step = speed * dt;

  // Determine whether the player intends to switch onto the perpendicular axis
  const wantsSpine = Math.abs(spineInput) > 0.25 && Math.abs(spineInput) >= Math.abs(crossInput) * 0.9;
  const wantsCross = Math.abs(crossInput) > 0.25 && Math.abs(crossInput) >= Math.abs(spineInput) * 0.9;

  if (boka.axis === 'cross') {
    const fixedCoord = getBokaLineCoord(boka.lineIndex, layout);
    const { min, max } = getLineSpanBounds(layout, boka.radius);
    const along = isH ? boka.y : boka.x;

    // Turning onto the central spine line at (fixedCoord, spineCoord)
    if (wantsSpine && Math.abs(crossInput) < 0.85) {
      const distToSpine = layout.spineCoord - along;
      if (Math.abs(distToSpine) <= Math.max(BOKA_TURN_WINDOW, step)) {
        // Snap onto the intersection and begin moving along the central spine!
        const spineBounds = getSpineSpanBounds(layout, boka.radius);
        const dir = spineInput > 0 ? 1 : -1;
        const nextSpinePos = Math.max(spineBounds.min, Math.min(spineBounds.max, fixedCoord + dir * step));
        boka.axis = 'spine';
        boka.targetLineIndex = null;
        boka.targetSpine = false;
        if (isH) {
          boka.x = nextSpinePos;
          boka.y = layout.spineCoord;
        } else {
          boka.x = layout.spineCoord;
          boka.y = nextSpinePos;
        }
        boka.speedAlongLine = dir * speed;
        return;
      }
      // Corner assist: slide smoothly toward the spine intersection so turning feels natural
      const dir = distToSpine > 0 ? 1 : -1;
      const nextAlong = Math.max(min, Math.min(max, along + dir * step));
      if (isH) {
        boka.x = fixedCoord;
        boka.y = nextAlong;
      } else {
        boka.x = nextAlong;
        boka.y = fixedCoord;
      }
      boka.speedAlongLine = dir * speed;
      return;
    }

    // Standard movement along the cross divider line
    const nextAlong = Math.max(min, Math.min(max, along + crossInput * step));
    if (isH) {
      boka.x = fixedCoord;
      boka.y = nextAlong;
    } else {
      boka.x = nextAlong;
      boka.y = fixedCoord;
    }
    boka.speedAlongLine = crossInput * speed;
    return;
  }

  // boka.axis === 'spine'
  const { min, max } = getSpineSpanBounds(layout, boka.radius);
  const along = isH ? boka.x : boka.y;

  // Turning onto a cross divider line (1..cases) at (lineCoords[i], spineCoord)
  if (wantsCross && Math.abs(spineInput) < 0.85) {
    let nearestIdx = 1;
    let nearestDist = Infinity;
    for (let i = 1; i <= layout.cases; i++) {
      const d = Math.abs(layout.lineCoords[i] - along);
      if (d < nearestDist) {
        nearestDist = d;
        nearestIdx = i;
      }
    }
    const targetCoord = layout.lineCoords[nearestIdx];
    if (nearestDist <= Math.max(BOKA_TURN_WINDOW, step)) {
      const crossBounds = getLineSpanBounds(layout, boka.radius);
      const dir = crossInput > 0 ? 1 : -1;
      const nextCrossPos = Math.max(crossBounds.min, Math.min(crossBounds.max, layout.spineCoord + dir * step));
      boka.axis = 'cross';
      boka.lineIndex = nearestIdx;
      boka.targetLineIndex = null;
      boka.targetSpine = false;
      if (isH) {
        boka.x = targetCoord;
        boka.y = nextCrossPos;
      } else {
        boka.x = nextCrossPos;
        boka.y = targetCoord;
      }
      boka.speedAlongLine = dir * speed;
      return;
    }
    // Corner assist: slide along the spine toward the nearest divider intersection
    const dir = targetCoord > along ? 1 : -1;
    const nextAlong = Math.max(min, Math.min(max, along + dir * step));
    if (isH) {
      boka.x = nextAlong;
      boka.y = layout.spineCoord;
    } else {
      boka.x = layout.spineCoord;
      boka.y = nextAlong;
    }
    boka.speedAlongLine = dir * speed;
    return;
  }

  // Standard forward/backward movement along the central spine line
  const nextAlong = Math.max(min, Math.min(max, along + spineInput * step));
  if (isH) {
    boka.x = nextAlong;
    boka.y = layout.spineCoord;
  } else {
    boka.x = layout.spineCoord;
    boka.y = nextAlong;
  }
  boka.speedAlongLine = spineInput * speed;
}

export function spawnCourtEntities(
  layout: CourtLayout,
  role: PlayerRole,
  teamSize: TeamSize
): {
  runners: RunnerEntity[];
  bokas: BokaEntity[];
} {
  const { orientation, playX, playY, playW, playH, courtX, startSize, cases } = layout;

  const runners: RunnerEntity[] = [];
  for (let i = 0; i < teamSize; i++) {
    const isPlayer = role === 'enjehana' && i === 0;
    const frac = (i + 1) / (teamSize + 1);
    let rx: number;
    let ry: number;
    if (orientation === 'horizontal') {
      rx = courtX + startSize * 0.65;
      ry = playY + playH * frac;
    } else {
      rx = playX + playW * frac;
      ry = playY + playH + startSize * 0.45;
    }
    runners.push({
      id: `runner_${i}`,
      name: isPlayer ? 'IANAO' : i % 2 === 1 ? MALAGASY_GIRLS[i % MALAGASY_GIRLS.length] : MALAGASY_BOYS[i % MALAGASY_BOYS.length],
      gender: i % 2 === 1 ? 'girl' : 'boy',
      isPlayer,
      x: rx,
      y: ry,
      vx: 0,
      vy: 0,
      radius: PLAYER_RADIUS,
      skinTone: SKIN_TONES[i % SKIN_TONES.length],
      jerseyColor: isPlayer ? '#D93829' : '#2B6EA6',
      dashTimer: 0,
      dashCooldown: 0,
      safe: false,
      caught: false,
      highestCase: 0,
      animPhase: i * 1.1,
      stumbleTimer: 0,
    });
  }

  const bokas: BokaEntity[] = [];
  const crossBounds = getLineSpanBounds(layout, BOKA_RADIUS);
  const spineBounds = getSpineSpanBounds(layout, BOKA_RADIUS);
  const interiorCount = Math.max(1, cases - 1);

  for (let i = 0; i < teamSize; i++) {
    // Lead Boka (i === 0) starts on the central spine line (and is player-controlled when role === 'boka')
    if (i === 0) {
      const startAlong = spineBounds.min + (spineBounds.max - spineBounds.min) * 0.5;
      const isPlayer = role === 'boka';
      bokas.push({
        id: 'boka_0',
        name: isPlayer ? 'IANAO' : MALAGASY_BOYS[2 % MALAGASY_BOYS.length],
        gender: 'boy',
        isPlayer,
        axis: 'spine',
        lineIndex: Math.floor(cases / 2),
        targetLineIndex: null,
        targetSpine: false,
        retargetCooldown: 0,
        x: orientation === 'horizontal' ? startAlong : layout.spineCoord,
        y: orientation === 'horizontal' ? layout.spineCoord : startAlong,
        speedAlongLine: 0,
        radius: BOKA_RADIUS,
        skinTone: SKIN_TONES[2 % SKIN_TONES.length],
        dashTimer: 0,
        dashCooldown: 0,
        animPhase: 0,
        patrolDir: 1,
      });
      continue;
    }

    // Remaining Bokas guard the white divider lines (1..cases-1)
    const ci = i - 1;
    const lineIndex = 1 + (ci % interiorCount);
    const lineCoord = getBokaLineCoord(lineIndex, layout);
    const frac = 0.24 + ((ci * 0.37) % 0.56);
    const along = crossBounds.min + (crossBounds.max - crossBounds.min) * frac;
    bokas.push({
      id: `boka_${i}`,
      name: i % 2 === 0 ? MALAGASY_BOYS[(i + 2) % MALAGASY_BOYS.length] : MALAGASY_GIRLS[(i + 2) % MALAGASY_GIRLS.length],
      gender: i % 2 === 0 ? 'boy' : 'girl',
      isPlayer: false,
      axis: 'cross',
      lineIndex,
      targetLineIndex: null,
      targetSpine: false,
      retargetCooldown: 0,
      x: orientation === 'horizontal' ? lineCoord : along,
      y: orientation === 'horizontal' ? along : lineCoord,
      speedAlongLine: 0,
      radius: BOKA_RADIUS,
      skinTone: SKIN_TONES[(i + 2) % SKIN_TONES.length],
      dashTimer: 0,
      dashCooldown: 0,
      animPhase: i * 0.9,
      patrolDir: i % 2 === 0 ? 1 : -1,
    });
  }

  return { runners, bokas };
}

export function clampRunnerToCourt(runner: RunnerEntity, layout: CourtLayout): void {
  const pad = runner.radius + 4;
  runner.x = Math.max(layout.courtX + pad, Math.min(layout.courtX + layout.courtW - pad, runner.x));
  runner.y = Math.max(layout.courtY + pad, Math.min(layout.courtY + layout.courtH - pad, runner.y));
}

export function checkBokaCapture(runner: RunnerEntity, boka: BokaEntity): boolean {
  if (runner.safe || runner.caught) return false;
  const dist = Math.hypot(runner.x - boka.x, runner.y - boka.y);
  return dist < runner.radius + boka.radius - 2;
}
