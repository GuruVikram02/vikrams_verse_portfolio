import { COLORS, POWER_UPS } from './config';
import type { BgStar, Bug, Bullet, FloatingText, Particle, PowerUp, Ship } from './types';

/** Stateless draw functions: (ctx, entity) → pixels. Easy to restyle or swap. */
type Ctx = CanvasRenderingContext2D;

const MONO = '"JetBrains Mono", ui-monospace, monospace';

export function drawBackground(ctx: Ctx, width: number, height: number, stars: BgStar[]) {
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, width, height);
  for (const s of stars) {
    ctx.fillStyle = `rgba(${COLORS.star}, ${s.alpha})`;
    ctx.fillRect(s.x, s.y, s.size, s.size * (1 + s.speed / 120));
  }
}

export function drawProductionLine(ctx: Ctx, width: number, height: number) {
  const y = height - 14;
  ctx.save();
  ctx.strokeStyle = `rgba(${COLORS.danger}, 0.45)`;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(0, y);
  ctx.lineTo(width, y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = `rgba(${COLORS.danger}, 0.7)`;
  ctx.font = `600 9px ${MONO}`;
  ctx.textAlign = 'right';
  ctx.fillText('PRODUCTION', width - 10, y - 5);
  ctx.restore();
}

export function drawShip(ctx: Ctx, ship: Ship, time: number, opts: { shield: boolean; blink: boolean }) {
  ctx.save();
  ctx.translate(ship.x, ship.y);
  if (opts.blink && Math.floor(time * 14) % 2 === 0) ctx.globalAlpha = 0.35;

  if (opts.shield) {
    ctx.strokeStyle = COLORS.shield;
    ctx.lineWidth = 2;
    ctx.globalAlpha *= 0.55 + 0.35 * Math.sin(time * 8);
    ctx.beginPath();
    ctx.arc(0, 0, ship.radius + 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = opts.blink ? 0.35 : 1;
  }

  ctx.rotate(ship.tilt * 0.3);

  // Thruster flame
  const flame = 8 + Math.random() * 8;
  ctx.fillStyle = COLORS.flame;
  ctx.beginPath();
  ctx.moveTo(-6, 12);
  ctx.lineTo(0, 12 + flame);
  ctx.lineTo(6, 12);
  ctx.closePath();
  ctx.fill();

  // Hull
  ctx.shadowColor = COLORS.ship;
  ctx.shadowBlur = 14;
  ctx.fillStyle = COLORS.ship;
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.lineTo(14, 12);
  ctx.lineTo(5, 7);
  ctx.lineTo(-5, 7);
  ctx.lineTo(-14, 12);
  ctx.closePath();
  ctx.fill();

  // Cockpit
  ctx.shadowBlur = 0;
  ctx.fillStyle = COLORS.bg;
  ctx.beginPath();
  ctx.ellipse(0, -3, 3.5, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawBug(ctx: Ctx, bug: Bug, time: number) {
  const r = bug.radius;
  const color = COLORS[bug.kind];
  ctx.save();
  ctx.translate(bug.x, bug.y);

  // Legs (animated scuttle)
  ctx.strokeStyle = color;
  ctx.lineWidth = bug.kind === 'crash' ? 2.5 : 1.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (const side of [-1, 1]) {
    for (let k = -1; k <= 1; k++) {
      const wiggle = Math.sin(time * 16 + k * 1.7 + bug.phase) * 3;
      ctx.moveTo(side * r * 0.45, k * r * 0.45);
      ctx.lineTo(side * r * 1.15, k * r * 0.6 + wiggle);
    }
  }
  // Antennae
  ctx.moveTo(-r * 0.15, -r * 0.95);
  ctx.lineTo(-r * 0.5, -r * 1.4);
  ctx.moveTo(r * 0.15, -r * 0.95);
  ctx.lineTo(r * 0.5, -r * 1.4);
  ctx.stroke();

  // Body + head
  ctx.shadowColor = color;
  ctx.shadowBlur = 10;
  ctx.fillStyle = bug.flash > 0 ? '#ffffff' : color;
  ctx.beginPath();
  ctx.ellipse(0, r * 0.15, r * 0.62, r * 0.82, 0, 0, Math.PI * 2);
  ctx.arc(0, -r * 0.72, r * 0.36, 0, Math.PI * 2);
  ctx.fill();

  // Shell seam
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.45);
  ctx.lineTo(0, r * 0.92);
  ctx.stroke();

  // HP pips for multi-hit bugs
  if (bug.maxHp > 1) {
    for (let i = 0; i < bug.maxHp; i++) {
      ctx.fillStyle = i < bug.hp ? color : 'rgba(255,255,255,0.15)';
      ctx.fillRect(-r + i * ((2 * r) / bug.maxHp) + 1, r + 6, (2 * r) / bug.maxHp - 2, 3);
    }
  }
  ctx.restore();
}

export function drawBullets(ctx: Ctx, bullets: Bullet[]) {
  ctx.save();
  ctx.fillStyle = COLORS.bullet;
  ctx.shadowColor = COLORS.ship;
  ctx.shadowBlur = 8;
  for (const b of bullets) ctx.fillRect(b.x - 1.5, b.y - 7, 3, 14);
  ctx.restore();
}

export function drawPowerUp(ctx: Ctx, p: PowerUp) {
  const color = COLORS[p.kind];
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.shadowColor = color;
  ctx.shadowBlur = 12;
  ctx.rotate(p.spin);
  ctx.strokeRect(-p.radius, -p.radius, p.radius * 2, p.radius * 2);
  ctx.rotate(-p.spin);
  ctx.shadowBlur = 0;
  ctx.fillStyle = color;
  ctx.font = `700 10px ${MONO}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(POWER_UPS[p.kind].badge, 0, 1);
  ctx.restore();
}

export function drawParticles(ctx: Ctx, particles: Particle[]) {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, p.size, p.size);
  }
  ctx.globalAlpha = 1;
}

export function drawTexts(ctx: Ctx, texts: FloatingText[]) {
  ctx.save();
  ctx.font = `600 12px ${MONO}`;
  ctx.textAlign = 'center';
  for (const t of texts) {
    ctx.globalAlpha = Math.min(1, t.life * 1.5);
    ctx.fillStyle = t.color;
    ctx.fillText(t.text, t.x, t.y);
  }
  ctx.restore();
}
