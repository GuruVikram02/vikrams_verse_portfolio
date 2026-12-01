import { BUGS, COLORS, CONFIG, POWER_UPS } from './config';
import { InputController } from './input';
import * as draw from './render';
import type { BgStar, Bug, BugKind, GameStatus, HudState, PowerUpKind, World } from './types';

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const hit = (a: { x: number; y: number }, b: { x: number; y: number }, radius: number) =>
  (a.x - b.x) ** 2 + (a.y - b.y) ** 2 < radius * radius;

/**
 * Bug Blaster: a framework-agnostic canvas game engine.
 *
 * - Fixed-timestep simulation decoupled from rendering (deterministic physics).
 * - DPR-aware canvas sizing for crisp rendering on high-density screens.
 * - Communicates with UI only through `onHud`, emitted when HUD values change,
 *   so React re-renders a handful of times per second instead of 60+.
 */
export class BugBlasterEngine {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly input: InputController;
  private world: World;
  private stars: BgStar[] = [];
  private status: GameStatus = 'idle';
  private width = 0;
  private height = 0;
  private raf = 0;
  private lastTime = 0;
  private accumulator = 0;
  private lastHudKey = '';

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly onHud: (hud: HudState) => void,
  ) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D is not supported');
    this.ctx = ctx;
    this.input = new InputController(canvas, () => this.togglePause());
    this.world = this.createWorld();
    this.emitHud();
  }

  // ---------- Public API ----------

  resize(width: number, height: number) {
    if (width === this.width && height === this.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = width;
    this.height = height;
    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    this.stars = Array.from({ length: Math.round((width * height) / 3000) }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      speed: rand(20, 120),
      size: Math.random() < 0.15 ? 2 : 1,
      alpha: rand(0.2, 0.8),
    }));
    const { ship } = this.world;
    ship.y = height - CONFIG.ship.bottomOffset;
    ship.x = clamp(ship.x || width / 2, ship.radius, width - ship.radius);
    if (this.status !== 'running') this.render();
  }

  start() {
    this.world = this.createWorld();
    this.input.reset();
    this.status = 'running';
    this.canvas.focus({ preventScroll: true });
    this.emitHud();
    this.loop();
  }

  pause() {
    if (this.status !== 'running') return;
    this.status = 'paused';
    cancelAnimationFrame(this.raf);
    this.emitHud();
  }

  resume() {
    if (this.status !== 'paused') return;
    this.status = 'running';
    this.canvas.focus({ preventScroll: true });
    this.emitHud();
    this.loop();
  }

  togglePause() {
    if (this.status === 'running') this.pause();
    else this.resume();
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.input.destroy();
  }

  // ---------- Loop ----------

  private loop() {
    cancelAnimationFrame(this.raf);
    this.lastTime = 0;
    this.accumulator = 0;
    this.raf = requestAnimationFrame(this.frame);
  }

  private frame = (time: number) => {
    if (this.status !== 'running') return;
    const elapsed = this.lastTime ? Math.min((time - this.lastTime) / 1000, CONFIG.maxFrame) : 0;
    this.lastTime = time;
    this.accumulator += elapsed;

    while (this.accumulator >= CONFIG.step && this.status === 'running') {
      this.update(CONFIG.step);
      this.accumulator -= CONFIG.step;
    }
    this.render();
    this.emitHud();
    if (this.status === 'running') this.raf = requestAnimationFrame(this.frame);
  };

  // ---------- Simulation ----------

  private createWorld(): World {
    return {
      ship: {
        x: this.width / 2,
        y: this.height - CONFIG.ship.bottomOffset,
        radius: CONFIG.ship.radius,
        tilt: 0,
      },
      bullets: [],
      bugs: [],
      powerUps: [],
      particles: [],
      texts: [],
      score: 0,
      lives: CONFIG.lives,
      wave: 1,
      time: 0,
      spawnTimer: 0.6,
      fireTimer: 0,
      shield: 0,
      rapid: 0,
      invulnerable: 0,
      shake: 0,
      damageFlash: 0,
    };
  }

  private update(dt: number) {
    const w = this.world;
    w.time += dt;
    w.wave = 1 + Math.floor(w.time / CONFIG.waveSeconds);
    w.shield = Math.max(0, w.shield - dt);
    w.rapid = Math.max(0, w.rapid - dt);
    w.invulnerable = Math.max(0, w.invulnerable - dt);
    w.shake = Math.max(0, w.shake - dt * 30);
    w.damageFlash = Math.max(0, w.damageFlash - dt * 2);

    this.updateShip(dt);
    this.updateBullets(dt);
    this.updateSpawning(dt);
    this.updateBugs(dt);
    this.updatePowerUps(dt);
    this.updateEffects(dt);
  }

  private updateShip(dt: number) {
    const { ship } = this.world;
    const maxStep = CONFIG.ship.speed * dt;
    const prevX = ship.x;
    const target = this.input.pointerX;

    ship.x += target !== null ? clamp(target - ship.x, -maxStep, maxStep) : this.input.axis * maxStep;
    ship.x = clamp(ship.x, ship.radius, this.width - ship.radius);
    ship.tilt += ((ship.x - prevX) / maxStep - ship.tilt) * 0.15;

    // Auto-fire: the player only has to steer.
    const w = this.world;
    w.fireTimer -= dt;
    if (w.fireTimer <= 0) {
      const y = ship.y - 20;
      if (w.rapid > 0) w.bullets.push({ x: ship.x - 7, y }, { x: ship.x + 7, y });
      else w.bullets.push({ x: ship.x, y });
      w.fireTimer = w.rapid > 0 ? CONFIG.ship.rapidCooldown : CONFIG.ship.fireCooldown;
    }
  }

  private updateBullets(dt: number) {
    const w = this.world;
    for (const b of w.bullets) b.y -= CONFIG.bullet.speed * dt;
    w.bullets = w.bullets.filter((b) => !b.dead && b.y > -20);
  }

  private updateSpawning(dt: number) {
    const w = this.world;
    w.spawnTimer -= dt;
    if (w.spawnTimer > 0) return;
    this.spawnBug();
    const { initialInterval, minInterval, rampPerSecond } = CONFIG.spawn;
    w.spawnTimer = Math.max(minInterval, initialInterval - w.time * rampPerSecond) * rand(0.75, 1.25);
  }

  private spawnBug() {
    const w = this.world;
    const available = (Object.keys(BUGS) as BugKind[]).filter((k) => BUGS[k].unlockWave <= w.wave);
    let roll = Math.random() * available.reduce((sum, k) => sum + BUGS[k].weight, 0);
    const kind = available.find((k) => (roll -= BUGS[k].weight) < 0) ?? 'bug';
    const spec = BUGS[kind];
    const x = rand(spec.radius + 10, this.width - spec.radius - 10);

    w.bugs.push({
      kind,
      x,
      baseX: x,
      y: -spec.radius * 2,
      vy: rand(spec.speed[0], spec.speed[1]) * (1 + (w.wave - 1) * CONFIG.speedRampPerWave),
      radius: spec.radius,
      hp: spec.hp,
      maxHp: spec.hp,
      phase: Math.random() * Math.PI * 2,
      flash: 0,
    });
  }

  private updateBugs(dt: number) {
    const w = this.world;
    const { ship } = w;

    for (const bug of w.bugs) {
      bug.y += bug.vy * dt;
      bug.flash = Math.max(0, bug.flash - dt);
      if (bug.kind === 'regression') {
        bug.x = clamp(bug.baseX + Math.sin(w.time * 3 + bug.phase) * 46, bug.radius, this.width - bug.radius);
      }

      for (const bullet of w.bullets) {
        if (bullet.dead || !hit(bullet, bug, bug.radius + CONFIG.bullet.radius)) continue;
        bullet.dead = true;
        bug.hp -= 1;
        bug.flash = 0.08;
        if (bug.hp <= 0) {
          this.squash(bug);
          break;
        }
      }
      if (bug.dead) continue;

      if (hit(bug, ship, bug.radius + ship.radius * 0.8)) {
        bug.dead = true;
        this.burst(bug.x, bug.y, COLORS[bug.kind], 14);
        if (w.shield > 0) this.addScore(bug, BUGS[bug.kind].score);
        else if (w.invulnerable <= 0) this.loseLife();
      } else if (bug.y - bug.radius > this.height) {
        bug.dead = true;
        this.world.texts.push({ x: clamp(bug.x, 60, this.width - 60), y: this.height - 30, text: 'SHIPPED TO PROD!', color: `rgb(${COLORS.danger})`, life: 1.2 });
        this.loseLife();
      }
    }
    w.bugs = w.bugs.filter((b) => !b.dead);
  }

  private squash(bug: Bug) {
    bug.dead = true;
    this.burst(bug.x, bug.y, COLORS[bug.kind], bug.kind === 'crash' ? 26 : 14);
    this.addScore(bug, BUGS[bug.kind].score);
    if (Math.random() < CONFIG.powerUp.dropChance) {
      const kinds = Object.keys(POWER_UPS) as PowerUpKind[];
      this.world.powerUps.push({ kind: kinds[Math.floor(Math.random() * kinds.length)], x: bug.x, y: bug.y, radius: CONFIG.powerUp.radius, spin: 0 });
    }
  }

  private addScore(at: { x: number; y: number }, points: number) {
    this.world.score += points;
    this.world.texts.push({ x: at.x, y: at.y, text: `+${points}`, color: COLORS.text, life: 0.8 });
  }

  private loseLife() {
    const w = this.world;
    w.lives -= 1;
    w.shake = 12;
    w.damageFlash = 0.5;
    w.invulnerable = CONFIG.ship.invulnerableFor;
    if (w.lives <= 0) {
      this.burst(w.ship.x, w.ship.y, COLORS.ship, 40);
      this.status = 'over';
    }
  }

  private updatePowerUps(dt: number) {
    const w = this.world;
    w.powerUps = w.powerUps.filter((p) => {
      p.y += CONFIG.powerUp.speed * dt;
      p.spin += dt * 2;
      if (hit(p, w.ship, p.radius + w.ship.radius)) {
        if (p.kind === 'shield') w.shield = CONFIG.powerUp.duration;
        else w.rapid = CONFIG.powerUp.duration;
        w.texts.push({ x: p.x, y: p.y - 10, text: POWER_UPS[p.kind].label.toUpperCase(), color: COLORS[p.kind], life: 1.2 });
        return false;
      }
      return p.y < this.height + 20;
    });
  }

  private burst(x: number, y: number, color: string, count: number) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = rand(60, 260);
      const life = rand(0.3, 0.7);
      this.world.particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life, maxLife: life, size: rand(1.5, 3.5), color });
    }
  }

  private updateEffects(dt: number) {
    const w = this.world;
    const drag = Math.pow(0.04, dt);
    w.particles = w.particles.filter((p) => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= drag;
      p.vy *= drag;
      p.life -= dt;
      return p.life > 0;
    });
    w.texts = w.texts.filter((t) => {
      t.y -= 34 * dt;
      t.life -= dt;
      return t.life > 0;
    });
    for (const s of this.stars) {
      s.y += s.speed * dt;
      if (s.y > this.height) {
        s.y = -2;
        s.x = Math.random() * this.width;
      }
    }
  }

  // ---------- Rendering ----------

  private render() {
    const { ctx, width, height, world: w } = this;
    if (!width || !height) return;

    ctx.save();
    draw.drawBackground(ctx, width, height, this.stars);
    if (w.shake > 0) ctx.translate(rand(-1, 1) * w.shake, rand(-1, 1) * w.shake);
    draw.drawProductionLine(ctx, width, height);
    for (const p of w.powerUps) draw.drawPowerUp(ctx, p);
    for (const bug of w.bugs) draw.drawBug(ctx, bug, w.time);
    draw.drawBullets(ctx, w.bullets);
    if (this.status !== 'over') {
      draw.drawShip(ctx, w.ship, w.time, { shield: w.shield > 0, blink: w.invulnerable > 0 });
    }
    draw.drawParticles(ctx, w.particles);
    draw.drawTexts(ctx, w.texts);
    ctx.restore();

    if (w.damageFlash > 0) {
      ctx.fillStyle = `rgba(${COLORS.danger}, ${w.damageFlash * 0.35})`;
      ctx.fillRect(0, 0, width, height);
    }
  }

  private emitHud() {
    const w = this.world;
    const hud: HudState = {
      status: this.status,
      score: w.score,
      lives: w.lives,
      wave: w.wave,
      powerUp: w.shield > 0 ? 'shield' : w.rapid > 0 ? 'rapid' : null,
    };
    const key = `${hud.status}|${hud.score}|${hud.lives}|${hud.wave}|${hud.powerUp}`;
    if (key === this.lastHudKey) return;
    this.lastHudKey = key;
    this.onHud(hud);
  }
}
