import {
  AmbientCritter,
  BokaEntity,
  CourtLayout,
  FloatingText,
  GameOutcome,
  Language,
  PlayerRole,
  PlayMode,
  RunnerEntity,
  TerrainTheme,
} from './types';
import { getText } from './i18n';

export interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  gravity: number;
  shape?: 'circle' | 'confetti';
  angle?: number;
  spin?: number;
}

export interface RenderState {
  layout: CourtLayout;
  terrain: TerrainTheme;
  lang: Language;
  role: PlayerRole;
  playMode?: PlayMode;
  runners: RunnerEntity[];
  bokas: BokaEntity[];
  particles: Particle[];
  floatingTexts: FloatingText[];
  critters: AmbientCritter[];
  elapsed: number;
  shakeX: number;
  shakeY: number;
  isTitle: boolean;
  outcome: GameOutcome | null;
  endAnimTimer: number;
}

const INK = '#241913';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawBaobab(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, elapsed: number, phase: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  ctx.fillStyle = 'rgba(36, 25, 19, 0.18)';
  ctx.beginPath();
  ctx.ellipse(6, 6, 36, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  const sway = Math.sin(elapsed * 1.1 + phase) * 2;
  ctx.fillStyle = '#A86E4B';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-16, 4);
  ctx.quadraticCurveTo(-18, -28, -11, -56);
  ctx.quadraticCurveTo(-22, -68, -28 + sway * 0.4, -76);
  ctx.lineTo(-14 + sway * 0.4, -74);
  ctx.quadraticCurveTo(-8, -68, -3, -64);
  ctx.lineTo(1, -78 + sway * 0.2);
  ctx.lineTo(8, -64);
  ctx.quadraticCurveTo(18, -68, 28 + sway * 0.4, -75);
  ctx.lineTo(16 + sway * 0.4, -60);
  ctx.quadraticCurveTo(10, -48, 12, -26);
  ctx.quadraticCurveTo(16, -8, 18, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#C98F66';
  ctx.beginPath();
  ctx.moveTo(-6, 1);
  ctx.quadraticCurveTo(-8, -30, -4, -56);
  ctx.lineTo(3, -55);
  ctx.quadraticCurveTo(2, -28, 4, 1);
  ctx.closePath();
  ctx.fill();

  const puff = (px: number, py: number, rx: number, ry: number, c: string) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(px + sway, py, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  };
  ctx.lineWidth = 2.2;
  puff(-26, -80, 22, 13, '#4B8B3B');
  puff(26, -79, 23, 13, '#468436');
  puff(0, -88, 30, 16, '#5BA345');

  ctx.fillStyle = '#82C75C';
  ctx.beginPath();
  ctx.ellipse(-6 + sway, -93, 16, 7, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTranoGasy(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, roofColor: string): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  ctx.fillStyle = 'rgba(36, 25, 19, 0.2)';
  ctx.beginPath();
  ctx.ellipse(4, 10, 44, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#D96B43';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  drawRoundedRect(ctx, -34, -36, 68, 44, 3);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#E88358';
  ctx.fillRect(-32, -34, 24, 40);

  ctx.fillStyle = '#6E3B23';
  ctx.fillRect(-30, -14, 60, 4);
  for (let px = -24; px <= 24; px += 12) {
    ctx.fillRect(px - 1.5, -32, 3, 20);
  }

  ctx.fillStyle = '#4E2A1A';
  drawRoundedRect(ctx, -8, -10, 16, 18, 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFF0B8';
  for (const [wx, wy, wh] of [[-24, -28, 10], [14, -28, 10], [-24, -8, 9], [14, -8, 9]]) {
    ctx.fillRect(wx, wy, 10, wh);
    ctx.strokeRect(wx, wy, 10, wh);
  }

  ctx.fillStyle = roofColor;
  ctx.beginPath();
  ctx.moveTo(-42, -34);
  ctx.lineTo(0, -64);
  ctx.lineTo(42, -34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-2, -64);
  ctx.lineTo(-8, -71);
  ctx.moveTo(2, -64);
  ctx.lineTo(8, -71);
  ctx.stroke();
  ctx.restore();
}

function drawOmby(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, flip: number, elapsed: number, phase: number, color: string): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * flip, scale);
  const bob = Math.sin(elapsed * 2.2 + phase) * 1.4;
  const tailSwing = Math.sin(elapsed * 4.5 + phase) * 5;

  ctx.fillStyle = 'rgba(36, 25, 19, 0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 10, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#3D2719';
  for (const lx of [-13, -7, 7, 13]) ctx.fillRect(lx - 2, 1, 4, 10);

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-18, -6);
  ctx.quadraticCurveTo(-24, -1 + tailSwing * 0.4, -22, 7 + tailSwing * 0.25);
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(0, -6, 19, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(8, -16, 8, 6.5, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.save();
  ctx.translate(18, -10 + bob);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(4, 1, 9, 7, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(2, -5);
  ctx.quadraticCurveTo(0, -14, -5, -16);
  ctx.moveTo(6, -5);
  ctx.quadraticCurveTo(10, -14, 14, -15);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.6;
  ctx.stroke();
  ctx.strokeStyle = '#FFF8EB';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(6, -1, 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#E5B49A';
  ctx.beginPath();
  ctx.ellipse(11, 4, 3.5, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

function drawMaki(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, flip: number, elapsed: number, phase: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * flip, scale);
  const hop = Math.max(0, Math.sin(elapsed * 3.1 + phase)) * 4;
  const tailWave = Math.sin(elapsed * 3.8 + phase) * 0.22;

  ctx.fillStyle = 'rgba(36, 25, 19, 0.16)';
  ctx.beginPath();
  ctx.ellipse(0, 7, 13, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(0, -hop);

  ctx.save();
  ctx.translate(-7, -2);
  ctx.rotate(-0.4 + tailWave);
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#241913' : '#FFF8EB';
    ctx.beginPath();
    ctx.ellipse(-4 - i * 4.5, -i * 4.2, 4.2, 3.2, -0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  ctx.restore();

  ctx.fillStyle = '#9EA4A8';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.ellipse(0, -3, 10, 8, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFF8EB';
  ctx.beginPath();
  ctx.ellipse(2, -1, 5.5, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FFF8EB';
  ctx.beginPath();
  ctx.arc(8, -11, 7.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(3, -17, 3.4, 0, Math.PI * 2);
  ctx.arc(12, -16, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.ellipse(6.5, -11, 2.3, 2, 0, 0, Math.PI * 2);
  ctx.ellipse(11.5, -11, 2.3, 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#F2C12E';
  ctx.beginPath();
  ctx.arc(6.8, -11.1, 1.0, 0, Math.PI * 2);
  ctx.arc(11.8, -11.1, 1.0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(14.5, -8.5, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawAkoho(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, flip: number, elapsed: number, phase: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * flip, scale);
  const peck = Math.max(0, Math.sin(elapsed * 4.5 + phase) - 0.55) * 0.9;

  ctx.fillStyle = 'rgba(36, 25, 19, 0.16)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 10, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#E59A28';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-2, 1);
  ctx.lineTo(-2, 6);
  ctx.moveTo(3, 1);
  ctx.lineTo(3, 6);
  ctx.stroke();
  ctx.rotate(peck * 0.45);

  ctx.fillStyle = '#244A3C';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(-9, -6, 6, 3.2, -0.8, 0, Math.PI * 2);
  ctx.ellipse(-11, -3, 5, 2.8, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#F28B30';
  ctx.beginPath();
  ctx.ellipse(0, -3, 9, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#D95D24';
  ctx.beginPath();
  ctx.ellipse(-1, -2, 5, 3.3, 0.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FFF8EB';
  ctx.beginPath();
  ctx.arc(8, -8, 4.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#D93829';
  ctx.beginPath();
  ctx.arc(6.5, -13, 2.1, 0, Math.PI * 2);
  ctx.arc(9.5, -13, 2.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#F2C12E';
  ctx.beginPath();
  ctx.moveTo(12, -8.5);
  ctx.lineTo(16.5, -7);
  ctx.lineTo(12, -5.5);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(9.5, -8.5, 1.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGana(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, flip: number, elapsed: number, phase: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * flip, scale);
  ctx.rotate(Math.sin(elapsed * 5 + phase) * 0.1);

  ctx.fillStyle = 'rgba(36, 25, 19, 0.14)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 11, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FFF9EE';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.ellipse(0, -2, 10, 6, -0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#E6DFCE';
  ctx.beginPath();
  ctx.ellipse(-2, -2, 5.5, 3.2, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFF9EE';
  ctx.beginPath();
  ctx.arc(8, -9, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#F2C12E';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.ellipse(14.5, -8, 4.5, 2.2, 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(9.8, -10, 1.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawRiceTerraces(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, elapsed: number): void {
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, 14);
  ctx.clip();
  const layers = 4;
  for (let i = 0; i < layers; i++) {
    const ly = y + (i * h) / layers;
    const lh = h / layers + 2;
    const green = ['#6DB64F', '#5CA542', '#7BC456', '#4E9438'][i % 4];
    ctx.fillStyle = green;
    ctx.fillRect(x, ly, w, lh);
    ctx.strokeStyle = '#3B6F2C';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x, ly);
    ctx.lineTo(x + w, ly);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(202, 240, 248, 0.28)';
    ctx.lineWidth = 1.4;
    const shift = Math.sin(elapsed * 1.4 + i) * 5;
    for (let rx = x + 16; rx < x + w - 16; rx += 38) {
      ctx.beginPath();
      ctx.moveTo(rx + shift, ly + lh * 0.52);
      ctx.lineTo(rx + 18 + shift, ly + lh * 0.52);
      ctx.stroke();
    }
  }
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = '#3A6E2B';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, x, y, w, h, 14);
  ctx.stroke();
  ctx.restore();
}

function drawForestCanopy(ctx: CanvasRenderingContext2D, worldW: number, baseY: number, elapsed: number, seed: number): void {
  ctx.save();
  const colors = ['#2F6B36', '#3B7E3E', '#2A5E30'];
  const step = 46;
  for (let i = -1; i <= Math.ceil(worldW / step) + 1; i++) {
    const cx = i * step + ((i * 19 + seed) % 14);
    const cy = baseY + Math.sin(i * 1.7 + seed) * 6;
    const r = 24 + ((i * 7 + seed) % 12);
    const sway = Math.sin(elapsed * 0.9 + i * 0.8) * 1.5;
    ctx.fillStyle = colors[(i + 10) % colors.length];
    ctx.beginPath();
    ctx.arc(cx + sway, cy, r, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4C9645';
    ctx.beginPath();
    ctx.arc(cx + sway - 4, cy - 6, r * 0.45, Math.PI, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawLambaBorder(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const colors = ['#D93829', '#FFF8EB', '#4F9A3D', '#F2C12E'];
  const stripe = 18;
  if (w >= h) {
    for (let sx = x; sx < x + w + stripe; sx += stripe) {
      ctx.fillStyle = colors[Math.floor((sx - x) / stripe) % colors.length];
      ctx.fillRect(sx, y, stripe, h);
    }
  } else {
    for (let sy = y; sy < y + h + stripe; sy += stripe) {
      ctx.fillStyle = colors[Math.floor((sy - y) / stripe) % colors.length];
      ctx.fillRect(x, sy, w, stripe);
    }
  }
  ctx.restore();
}

function drawBackground(ctx: CanvasRenderingContext2D, state: RenderState): void {
  const { layout, terrain, elapsed } = state;
  const { worldW, worldH, orientation } = layout;
  const horizonY = orientation === 'horizontal' ? 126 : 138;

  const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY + 20);
  if (terrain === 'antsaha') {
    skyGrad.addColorStop(0, '#4FA9EA');
    skyGrad.addColorStop(1, '#BCE6FA');
  } else {
    skyGrad.addColorStop(0, '#59AEE8');
    skyGrad.addColorStop(1, '#FDE3B8');
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, worldW, horizonY + 25);

  const sunX = worldW * 0.84;
  const sunY = orientation === 'horizontal' ? 54 : 62;
  ctx.fillStyle = 'rgba(255, 241, 178, 0.35)';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFE26A';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 21, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 252, 244, 0.86)';
  for (let i = 0; i < 3; i++) {
    const cx = ((i * worldW * 0.38 + elapsed * (8 + i * 2)) % (worldW + 140)) - 70;
    const cy = 36 + (i % 2) * 24;
    ctx.beginPath();
    ctx.arc(cx, cy, 15, 0, Math.PI * 2);
    ctx.arc(cx + 17, cy - 5, 19, 0, Math.PI * 2);
    ctx.arc(cx + 36, cy, 14, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = terrain === 'antsaha' ? '#6AA86D' : '#96A672';
  ctx.beginPath();
  ctx.moveTo(0, horizonY + 12);
  ctx.quadraticCurveTo(worldW * 0.25, horizonY - 36, worldW * 0.52, horizonY - 8);
  ctx.quadraticCurveTo(worldW * 0.78, horizonY - 42, worldW, horizonY - 12);
  ctx.lineTo(worldW, horizonY + 30);
  ctx.lineTo(0, horizonY + 30);
  ctx.closePath();
  ctx.fill();

  drawForestCanopy(ctx, worldW, horizonY + 4, elapsed, terrain === 'antsaha' ? 3 : 11);

  if (terrain === 'antsaha') {
    const g = ctx.createLinearGradient(0, horizonY, 0, worldH);
    g.addColorStop(0, '#6BB44C');
    g.addColorStop(1, '#4C913A');
    ctx.fillStyle = g;
    ctx.fillRect(0, horizonY, worldW, worldH - horizonY);

    if (orientation === 'horizontal') {
      drawRiceTerraces(ctx, 20, horizonY + 8, 300, 44, elapsed);
      drawRiceTerraces(ctx, worldW - 320, horizonY + 8, 300, 44, elapsed);
      drawRiceTerraces(ctx, 20, worldH - 76, 360, 56, elapsed);
      drawRiceTerraces(ctx, worldW - 380, worldH - 76, 360, 56, elapsed);
      drawBaobab(ctx, 90, 152, 0.88, elapsed, 0.2);
      drawBaobab(ctx, 210, 148, 0.64, elapsed, 1.5);
      drawBaobab(ctx, 845, 152, 0.76, elapsed, 2.1);
      drawBaobab(ctx, 968, 160, 0.9, elapsed, 0.9);
      drawBaobab(ctx, 56, 540, 0.62, elapsed, 2.8);
      drawBaobab(ctx, 988, 542, 0.64, elapsed, 0.5);
    } else {
      drawRiceTerraces(ctx, 8, horizonY - 4, 130, 32, elapsed);
      drawRiceTerraces(ctx, worldW - 138, horizonY - 4, 130, 32, elapsed);
      drawBaobab(ctx, 40, 128, 0.56, elapsed, 0.3);
      drawBaobab(ctx, worldW - 40, 128, 0.54, elapsed, 1.6);
      drawBaobab(ctx, 30, 520, 0.48, elapsed, 2.4);
      drawBaobab(ctx, worldW - 30, 520, 0.48, elapsed, 0.9);
    }
  } else {
    const g = ctx.createLinearGradient(0, horizonY, 0, worldH);
    g.addColorStop(0, '#81B353');
    g.addColorStop(0.2, '#D9A773');
    g.addColorStop(1, '#C58E5A');
    ctx.fillStyle = g;
    ctx.fillRect(0, horizonY, worldW, worldH - horizonY);

    if (orientation === 'horizontal') {
      drawRiceTerraces(ctx, worldW * 0.34, horizonY + 6, worldW * 0.32, 42, elapsed);
      drawRiceTerraces(ctx, 320, worldH - 70, 210, 52, elapsed);

      // Village duck pond
      ctx.fillStyle = '#4EA3CC';
      ctx.strokeStyle = '#6D8C4A';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(worldW * 0.85, worldH - 52, 74, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      drawBaobab(ctx, 64, 152, 0.8, elapsed, 0.4);
      drawTranoGasy(ctx, 186, 152, 0.9, '#7D3B26');
      drawTranoGasy(ctx, 854, 152, 0.9, '#8E5326');
      drawBaobab(ctx, 978, 156, 0.78, elapsed, 1.8);
      drawTranoGasy(ctx, 146, 548, 0.8, '#6E3622');
      drawTranoGasy(ctx, 636, 550, 0.74, '#8A4F25');
    } else {
      drawRiceTerraces(ctx, 8, horizonY - 4, 128, 32, elapsed);
      drawRiceTerraces(ctx, worldW - 136, horizonY - 4, 128, 32, elapsed);

      ctx.fillStyle = '#4EA3CC';
      ctx.strokeStyle = '#6D8C4A';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(worldW - 22, 392, 26, 40, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      drawBaobab(ctx, 38, 128, 0.56, elapsed, 0.2);
      drawBaobab(ctx, worldW - 38, 128, 0.54, elapsed, 1.5);
      drawTranoGasy(ctx, 26, 300, 0.42, '#7D3B26');
      drawTranoGasy(ctx, 26, 490, 0.42, '#6E3622');
      drawTranoGasy(ctx, worldW - 26, 286, 0.42, '#8E5326');
    }
  }
}

function drawCourt(ctx: CanvasRenderingContext2D, state: RenderState): void {
  const { layout, lang, bokas, role, elapsed } = state;
  const { courtX, courtY, courtW, courtH, playX, playY, playW, playH, startSize, finishSize, caseSize, cases, orientation } = layout;
  const t = getText(lang);

  // Drop shadow & raised wooden frame
  ctx.fillStyle = 'rgba(36, 25, 19, 0.25)';
  drawRoundedRect(ctx, courtX - 8, courtY - 4, courtW + 22, courtH + 20, 14);
  ctx.fill();

  ctx.fillStyle = '#7A3E1D';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, courtX - 10, courtY - 10, courtW + 20, courtH + 20, 12);
  ctx.fill();
  ctx.stroke();

  // Signature V1.0 Lamba striped borders
  if (orientation === 'horizontal') {
    drawLambaBorder(ctx, courtX - 2, courtY - 8, courtW + 4, 7);
    drawLambaBorder(ctx, courtX - 2, courtY + courtH + 1, courtW + 4, 7);
  } else {
    drawLambaBorder(ctx, courtX - 8, courtY - 2, 7, courtH + 4);
    drawLambaBorder(ctx, courtX + courtW + 1, courtY - 2, 7, courtH + 4);
  }

  // Play area warm ochre earth base
  ctx.fillStyle = '#D58D4E';
  ctx.fillRect(playX, playY, playW, playH);

  // Subtle alternating shade & earth pebbles across cases
  for (let i = 0; i < cases; i++) {
    if (orientation === 'horizontal') {
      const cx = playX + i * caseSize;
      ctx.fillStyle = i % 2 === 0 ? '#D89254' : '#CE8648';
      ctx.fillRect(cx, playY, caseSize, playH);
      ctx.fillStyle = 'rgba(115, 58, 22, 0.14)';
      ctx.beginPath();
      ctx.arc(cx + caseSize * 0.28, playY + playH * 0.26, 2.5, 0, Math.PI * 2);
      ctx.arc(cx + caseSize * 0.72, playY + playH * 0.72, 3, 0, Math.PI * 2);
      ctx.fill();

      // Forward chevron cue
      ctx.strokeStyle = 'rgba(255, 248, 235, 0.42)';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const midX = cx + caseSize * 0.5;
      const midY = playY + playH * 0.5;
      ctx.beginPath();
      ctx.moveTo(midX - 6, midY - 12);
      ctx.lineTo(midX + 6, midY);
      ctx.lineTo(midX - 6, midY + 12);
      ctx.stroke();

      // Subtle case number in bottom-left
      ctx.fillStyle = 'rgba(255, 248, 235, 0.85)';
      ctx.font = '800 13px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillText(String(i + 1), cx + 7, playY + playH - 6);
    } else {
      const cy = playY + playH - (i + 1) * caseSize;
      ctx.fillStyle = i % 2 === 0 ? '#D89254' : '#CE8648';
      ctx.fillRect(playX, cy, playW, caseSize);
      ctx.fillStyle = 'rgba(115, 58, 22, 0.14)';
      ctx.beginPath();
      ctx.arc(playX + playW * 0.22, cy + caseSize * 0.35, 2.5, 0, Math.PI * 2);
      ctx.arc(playX + playW * 0.78, cy + caseSize * 0.65, 2.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 248, 235, 0.44)';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const midX = playX + playW * 0.5;
      const midY = cy + caseSize * 0.5;
      ctx.beginPath();
      ctx.moveTo(midX - 11, midY + 5);
      ctx.lineTo(midX, midY - 6);
      ctx.lineTo(midX + 11, midY + 5);
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 248, 235, 0.88)';
      ctx.font = '800 12px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillText(String(i + 1), playX + 8, cy + caseSize - 6);
    }
  }

  // FIAINGANA (Start Zone) - soft sage green
  ctx.fillStyle = '#D1DFCE';
  if (orientation === 'horizontal') {
    ctx.fillRect(courtX, courtY, startSize, courtH);
    ctx.save();
    ctx.translate(courtX + 18, courtY + courtH * 0.5);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#3F6344';
    ctx.font = '800 13px "Bricolage Grotesque", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(t.startZone, 0, 0);
    ctx.restore();
  } else {
    ctx.fillRect(courtX, playY + playH, courtW, startSize);
    ctx.fillStyle = '#3F6344';
    ctx.font = '800 12px "Bricolage Grotesque", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(t.startZone, courtX + courtW * 0.5, playY + playH + startSize - 5);
  }

  // FAHATONGAVANA (Finish Zone) - warm cream-yellow + checkered strip
  ctx.fillStyle = '#FCE6A4';
  const checker = 11;
  if (orientation === 'horizontal') {
    const fx = playX + playW;
    ctx.fillRect(fx, courtY, finishSize, courtH);
    for (let cy = courtY; cy < courtY + courtH; cy += checker) {
      const row = Math.floor((cy - courtY) / checker);
      ctx.fillStyle = row % 2 === 0 ? '#241913' : '#FFF8EB';
      ctx.fillRect(fx, cy, checker, Math.min(checker, courtY + courtH - cy));
      ctx.fillStyle = row % 2 === 0 ? '#FFF8EB' : '#241913';
      ctx.fillRect(fx + checker, cy, checker, Math.min(checker, courtY + courtH - cy));
    }
    ctx.save();
    ctx.translate(fx + checker * 2 + (finishSize - checker * 2) * 0.5, courtY + courtH * 0.5);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#754C11';
    ctx.font = '800 13px "Bricolage Grotesque", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(t.finishZone, 0, 0);
    ctx.restore();
  } else {
    ctx.fillRect(courtX, courtY, courtW, finishSize);
    for (let cx = courtX; cx < courtX + courtW; cx += checker) {
      const col = Math.floor((cx - courtX) / checker);
      ctx.fillStyle = col % 2 === 0 ? '#241913' : '#FFF8EB';
      ctx.fillRect(cx, playY - checker, Math.min(checker, courtX + courtW - cx), checker);
      ctx.fillStyle = col % 2 === 0 ? '#FFF8EB' : '#241913';
      ctx.fillRect(cx, playY - checker * 2, Math.min(checker, courtX + courtW - cx), checker);
    }
    ctx.fillStyle = '#754C11';
    ctx.font = '800 13px "Bricolage Grotesque", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(t.finishZone, courtX + courtW * 0.5, courtY + (finishSize - checker * 2) * 0.5 + 1);
  }

  // Crisp V1.0 white court divider lines (where Bokas patrol strictly!)
  const guardedLines = new Set(
    bokas.filter((b) => b.axis === 'cross').map((b) => b.lineIndex)
  );
  const spineGuarded = bokas.some((b) => b.axis === 'spine');
  const pulse = 0.25 + Math.sin(elapsed * 5) * 0.12;
  const playerBoka = role === 'boka' ? bokas.find((b) => b.isPlayer) : undefined;

  // Central spine line (vertical on mobile, horizontal on desktop) for forward/backward Boka pursuit!
  if (spineGuarded) {
    ctx.strokeStyle = playerBoka?.axis === 'spine' ? `rgba(242, 193, 46, ${pulse + 0.12})` : `rgba(217, 56, 41, ${pulse})`;
    ctx.lineWidth = 10;
    ctx.beginPath();
    if (orientation === 'horizontal') {
      ctx.moveTo(playX + 2, layout.spineCoord);
      ctx.lineTo(playX + playW - 2, layout.spineCoord);
    } else {
      ctx.moveTo(layout.spineCoord, playY + 2);
      ctx.lineTo(layout.spineCoord, playY + playH - 2);
    }
    ctx.stroke();
  }
  ctx.strokeStyle = '#FFF8EB';
  ctx.lineWidth = spineGuarded ? 4.4 : 3.2;
  ctx.beginPath();
  if (orientation === 'horizontal') {
    ctx.moveTo(playX, layout.spineCoord);
    ctx.lineTo(playX + playW, layout.spineCoord);
  } else {
    ctx.moveTo(layout.spineCoord, playY);
    ctx.lineTo(layout.spineCoord, playY + playH);
  }
  ctx.stroke();

  for (let i = 0; i <= cases; i++) {
    const coord = layout.lineCoords[i];
    const isGuarded = guardedLines.has(i);
    if (isGuarded) {
      const isPlayerLine = playerBoka?.axis === 'cross' && playerBoka.lineIndex === i;
      ctx.strokeStyle = isPlayerLine ? `rgba(242, 193, 46, ${pulse + 0.12})` : `rgba(217, 56, 41, ${pulse})`;
      ctx.lineWidth = 10;
      ctx.beginPath();
      if (orientation === 'horizontal') {
        ctx.moveTo(coord, playY + 2);
        ctx.lineTo(coord, playY + playH - 2);
      } else {
        ctx.moveTo(playX + 2, coord);
        ctx.lineTo(playX + playW - 2, coord);
      }
      ctx.stroke();
    }

    if (i < cases) {
      ctx.strokeStyle = '#FFF8EB';
      ctx.lineWidth = isGuarded ? 4.4 : 3.2;
      ctx.beginPath();
      if (orientation === 'horizontal') {
        ctx.moveTo(coord, playY);
        ctx.lineTo(coord, playY + playH);
      } else {
        ctx.moveTo(playX, coord);
        ctx.lineTo(playX + playW, coord);
      }
      ctx.stroke();
    }

    // Chalk dot at intersection with the central spine line (1..cases, including FAHATONGAVANA!)
    if (i > 0) {
      const nearPlayer =
        playerBoka &&
        Math.hypot(
          playerBoka.x - (orientation === 'horizontal' ? coord : layout.spineCoord),
          playerBoka.y - (orientation === 'horizontal' ? layout.spineCoord : coord)
        ) < 34;
      ctx.fillStyle = nearPlayer ? '#FFE26A' : '#FFF8EB';
      ctx.strokeStyle = INK;
      ctx.lineWidth = nearPlayer ? 2.2 : 1.8;
      ctx.beginPath();
      if (orientation === 'horizontal') {
        ctx.arc(coord, layout.spineCoord, nearPlayer ? 6 : 4.5, 0, Math.PI * 2);
      } else {
        ctx.arc(layout.spineCoord, coord, nearPlayer ? 6 : 4.5, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.stroke();
    }
  }
}



function drawPerson(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  opts: {
    isBoka: boolean;
    isPlayer: boolean;
    gender: 'girl' | 'boy';
    skinTone: string;
    jerseyColor: string;
    tag?: string;
    moving: boolean;
    phase: number;
    stumbling?: boolean;
    caught?: boolean;
  }
): void {
  ctx.save();
  ctx.translate(x, y);

  // V1.0 ring indicator under feet (gold for IANAO, red for BOKA, grey/red dashed for caught)
  if (opts.caught) {
    ctx.strokeStyle = '#D93829';
    ctx.fillStyle = 'rgba(36, 25, 19, 0.25)';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.ellipse(0, 8, 20, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 0.72;
  } else if (opts.isPlayer) {
    ctx.strokeStyle = '#FFE26A';
    ctx.fillStyle = 'rgba(255, 226, 106, 0.25)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(0, 8, 22, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (opts.isBoka) {
    ctx.strokeStyle = '#D93829';
    ctx.fillStyle = 'rgba(217, 56, 41, 0.2)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 8, 21, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  const hop = opts.moving && !opts.caught ? Math.abs(Math.sin(opts.phase * 10)) * 3.5 : 0;
  ctx.translate(0, -hop);
  if (opts.stumbling) ctx.rotate(Math.sin(opts.phase * 30) * 0.22);

  // Legs
  ctx.fillStyle = '#3B281E';
  const stride = opts.moving ? Math.sin(opts.phase * 10) * 3.5 : 0;
  ctx.fillRect(-5, 3 + stride * 0.4, 4, 7);
  ctx.fillRect(1, 3 - stride * 0.4, 4, 7);

  // Body jersey
  ctx.fillStyle = opts.isBoka ? '#D93829' : opts.jerseyColor;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.1;
  drawRoundedRect(ctx, -9, -11, 18, 16, 6);
  ctx.fill();
  ctx.stroke();

  // Diagonal sash (yellow for Boka, white for runner)
  ctx.strokeStyle = opts.isBoka ? '#F2C12E' : '#FFF8EB';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-7, -9);
  ctx.lineTo(7, 3);
  ctx.stroke();

  // Head
  ctx.fillStyle = opts.skinTone;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -18, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hair & headband
  ctx.fillStyle = '#241812';
  if (opts.gender === 'girl') {
    ctx.beginPath();
    ctx.arc(0, -21, 9.2, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-9.5, -18, 3.2, 0, Math.PI * 2);
    ctx.arc(9.5, -18, 3.2, 0, Math.PI * 2);
    ctx.fill();
    if (!opts.isBoka && !opts.isPlayer) {
      ctx.fillStyle = '#FFF8EB';
      ctx.fillRect(-8.5, -23.5, 17, 2.8);
    }
  } else {
    ctx.beginPath();
    ctx.arc(0, -21.5, 9, Math.PI * 0.95, Math.PI * 2.05);
    ctx.fill();
    if (!opts.isBoka && !opts.isPlayer) {
      ctx.fillStyle = '#FFF8EB';
      ctx.fillRect(-8.5, -23.5, 17, 2.8);
    }
  }

  // Eyes
  ctx.fillStyle = '#FFF8EB';
  ctx.beginPath();
  ctx.arc(-3, -18, 2.1, 0, Math.PI * 2);
  ctx.arc(3, -18, 2.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(-3, -18, 1.15, 0, Math.PI * 2);
  ctx.arc(3, -18, 1.15, 0, Math.PI * 2);
  ctx.fill();

  // Mouth
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  if (opts.isBoka) {
    ctx.moveTo(-2.5, -13.2);
    ctx.quadraticCurveTo(0, -15, 2.5, -13.2);
  } else {
    ctx.moveTo(-2.8, -14.2);
    ctx.quadraticCurveTo(0, -12, 2.8, -14.2);
  }
  ctx.stroke();

  // Gold crown on Boka
  if (opts.isBoka) {
    ctx.fillStyle = '#F2C12E';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-6, -26);
    ctx.lineTo(-7.5, -33);
    ctx.lineTo(-2.5, -29);
    ctx.lineTo(0, -34);
    ctx.lineTo(2.5, -29);
    ctx.lineTo(7.5, -33);
    ctx.lineTo(6, -26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Caught X badge when immobilized
  if (opts.caught) {
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#D93829';
    ctx.strokeStyle = '#FFF8EB';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, -34, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#FFF8EB';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-3.2, -37.2);
    ctx.lineTo(3.2, -30.8);
    ctx.moveTo(3.2, -37.2);
    ctx.lineTo(-3.2, -30.8);
    ctx.stroke();
  } else if (opts.tag) {
    const ty = opts.isBoka ? -44 : -36;
    ctx.font = '800 10px "Bricolage Grotesque", sans-serif';
    const tw = ctx.measureText(opts.tag).width + 12;
    ctx.fillStyle = opts.isPlayer ? '#F2C12E' : opts.isBoka ? '#D93829' : '#2B6EA6';
    ctx.strokeStyle = opts.isPlayer ? INK : '#FFF8EB';
    ctx.lineWidth = 1.8;
    drawRoundedRect(ctx, -tw / 2, ty - 8, tw, 15, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = opts.isPlayer ? INK : '#FFF8EB';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(opts.tag, 0, ty);
  }

  ctx.restore();
}

export function renderGame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: RenderState
): { scale: number; offsetX: number; offsetY: number } {
  const { layout, elapsed, shakeX, shakeY } = state;
  const { worldW, worldH } = layout;

  const scale = Math.min(width / worldW, height / worldH);
  const offsetX = (width - worldW * scale) / 2;
  const offsetY = (height - worldH * scale) / 2;
  const worldHorizonY = layout.orientation === 'horizontal' ? 126 : 138;
  const screenHorizonY = offsetY + worldHorizonY * scale;

  ctx.save();
  ctx.fillStyle = state.terrain === 'antsaha' ? '#4FA9EA' : '#59AEE8';
  ctx.fillRect(0, 0, width, Math.max(0, screenHorizonY + 4));
  ctx.fillStyle = state.terrain === 'antsaha' ? '#4C913A' : '#C58E5A';
  ctx.fillRect(0, Math.max(0, screenHorizonY + 4), width, height);

  ctx.translate(offsetX + shakeX * scale, offsetY + shakeY * scale);
  ctx.scale(scale, scale);

  drawBackground(ctx, state);

  // Back critters
  for (const c of state.critters) {
    if (c.y >= layout.courtY + layout.courtH * 0.5) continue;
    if (c.kind === 'omby') drawOmby(ctx, c.x, c.y, c.scale, c.flip, elapsed, c.phase, c.color);
    else if (c.kind === 'maki') drawMaki(ctx, c.x, c.y, c.scale, c.flip, elapsed, c.phase);
    else if (c.kind === 'akoho') drawAkoho(ctx, c.x, c.y, c.scale, c.flip, elapsed, c.phase);
    else drawGana(ctx, c.x, c.y, c.scale, c.flip, elapsed, c.phase);
  }

  drawCourt(ctx, state);

  // Depth-sorted characters (Runners + Line-Locked Bokas; player wins close Y tie-breaks)
  const drawList: Array<{ y: number; priority: number; draw: () => void }> = [];
  const t = getText(state.lang);

  const isVictory = state.outcome === 'win';
  const isFail = state.outcome !== null && state.outcome !== 'win';

  const isMultiplayer = state.playMode === 'local' || state.playMode === 'online';

  for (const r of state.runners) {
    const celebrate = isVictory && state.role === 'enjehana' && r.safe;
    const droop = isFail && state.role === 'enjehana';
    const isHuman = isMultiplayer && (r.isPlayer || Boolean(r.ownerId));
    const tag = isMultiplayer ? (isHuman ? r.name : undefined) : r.isPlayer ? t.playerTag : undefined;
    drawList.push({
      y: r.y,
      priority: r.isPlayer ? 2 : isHuman ? 1 : 0,
      draw: () =>
        drawPerson(ctx, r.x, r.y + (celebrate ? -Math.abs(Math.sin(elapsed * 8 + r.animPhase)) * 10 : droop ? 2 : 0), {
          isBoka: false,
          isPlayer: r.isPlayer,
          gender: r.gender,
          skinTone: r.skinTone,
          jerseyColor: r.caught ? '#7B7470' : r.jerseyColor,
          tag,
          moving: celebrate || (!r.caught && Math.hypot(r.vx, r.vy) > 12),
          phase: celebrate ? elapsed * 1.4 + r.animPhase : r.animPhase,
          stumbling: (!r.caught && r.stumbleTimer > 0) || (droop && state.endAnimTimer < 0.75),
          caught: r.caught,
        }),
    });
  }

  for (const b of state.bokas) {
    const celebrate = isVictory && state.role === 'boka';
    const droop = isFail && state.role === 'boka';
    const isHuman = isMultiplayer && (b.isPlayer || Boolean(b.ownerId));
    const tag = isMultiplayer ? (isHuman ? b.name : t.bokaTag) : b.isPlayer ? t.playerTag : t.bokaTag;
    drawList.push({
      y: b.y,
      priority: b.isPlayer ? 2 : 1,
      draw: () =>
        drawPerson(ctx, b.x, b.y + (celebrate ? -Math.abs(Math.sin(elapsed * 8 + b.animPhase)) * 10 : droop ? 2 : 0), {
          isBoka: true,
          isPlayer: b.isPlayer,
          gender: b.gender,
          skinTone: b.skinTone,
          jerseyColor: '#D93829',
          tag,
          moving: celebrate || Math.abs(b.speedAlongLine) > 8,
          phase: celebrate ? elapsed * 1.4 + b.animPhase : b.animPhase,
          stumbling: droop && state.endAnimTimer < 0.75,
        }),
    });
  }

  drawList.sort((a, b) => {
    const dy = a.y - b.y;
    if (Math.abs(dy) < 10) return a.priority - b.priority;
    return dy;
  });
  for (const item of drawList) item.draw();

  // Foreground critters
  for (const c of state.critters) {
    if (c.y < layout.courtY + layout.courtH * 0.5) continue;
    if (c.kind === 'omby') drawOmby(ctx, c.x, c.y, c.scale, c.flip, elapsed, c.phase, c.color);
    else if (c.kind === 'maki') drawMaki(ctx, c.x, c.y, c.scale, c.flip, elapsed, c.phase);
    else if (c.kind === 'akoho') drawAkoho(ctx, c.x, c.y, c.scale, c.flip, elapsed, c.phase);
    else drawGana(ctx, c.x, c.y, c.scale, c.flip, elapsed, c.phase);
  }

  // Particles (supports circles and spinning confetti ribbons!)
  for (const p of state.particles) {
    if (!p.active) continue;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, (p.life / p.maxLife) * 1.25));
    ctx.fillStyle = p.color;
    if (p.shape === 'confetti') {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle ?? 0);
      ctx.fillRect(-p.size, -p.size * 0.48, p.size * 2, p.size * 0.96);
    } else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.globalAlpha = 1;

  // Floating texts
  for (const ft of state.floatingTexts) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
    ctx.font = `800 ${Math.round(15 * ft.scale)}px "Bricolage Grotesque", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 4;
    ctx.strokeStyle = INK;
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }

  // End-state visual flash / glow overlay in world space
  if (isVictory) {
    const flash = Math.max(0, 1 - state.endAnimTimer / 0.65);
    if (flash > 0) {
      ctx.fillStyle = `rgba(255, 232, 128, ${flash * 0.28})`;
      ctx.fillRect(0, 0, worldW, worldH);
    }
    // Expanding golden victory ring around court center
    const ringT = (state.endAnimTimer % 1.4) / 1.4;
    if (state.endAnimTimer < 2.8) {
      ctx.strokeStyle = `rgba(242, 193, 46, ${(1 - ringT) * 0.55})`;
      ctx.lineWidth = 6 * (1 - ringT * 0.6);
      ctx.beginPath();
      ctx.arc(layout.courtX + layout.courtW * 0.5, layout.courtY + layout.courtH * 0.5, 45 + ringT * 260, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (isFail) {
    const flash = Math.max(0, 1 - state.endAnimTimer / 0.55);
    if (flash > 0) {
      ctx.fillStyle = `rgba(217, 56, 41, ${flash * 0.26})`;
      ctx.fillRect(0, 0, worldW, worldH);
    }
    const pulse = 0.08 + Math.sin(elapsed * 4.2) * 0.035;
    ctx.fillStyle = `rgba(48, 22, 18, ${pulse})`;
    ctx.fillRect(0, 0, worldW, worldH);
  }

  ctx.restore();
  return { scale, offsetX, offsetY };
}
