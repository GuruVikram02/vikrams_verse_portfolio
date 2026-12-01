import { useEffect, useRef } from 'react';
import { useTheme } from '../../app/themeContext';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { readCssVar } from '../../lib/format';
import styles from './Starfield.module.css';

interface Star {
  x: number;
  y: number;
  depth: number;
  size: number;
  alpha: number;
  speed: number;
  phase: number;
  color: string;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

const PARALLAX = 0.18;
const MAX_STARS = 380;

function createStars(width: number, height: number, palette: string[]): Star[] {
  const count = Math.min(MAX_STARS, Math.floor((width * height) / 4200));
  return Array.from({ length: count }, () => {
    const depth = 0.15 + Math.random() * 0.85;
    const roll = Math.random();
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      depth,
      size: 0.3 + depth * 1.25,
      alpha: 0.25 + depth * 0.65,
      speed: 0.4 + Math.random() * 1.6,
      phase: Math.random() * Math.PI * 2,
      color: roll > 0.92 ? palette[1] : roll > 0.85 ? palette[2] : palette[0],
    };
  });
}

/**
 * Full-viewport parallax starfield on <canvas>. Depth-scaled parallax on
 * scroll, twinkling and the occasional shooting star. Pauses while the tab is
 * hidden; draws a single static frame for reduced-motion users.
 */
export function Starfield() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const palette = ['--star-rgb', '--star-tint-a', '--star-tint-b'].map((v) => `rgb(${readCssVar(v, '255,255,255')})`);
    const globalAlpha = Number(readCssVar('--star-alpha', '1')) || 1;

    let width = 0;
    let height = 0;
    let stars: Star[] = [];
    let shooting: ShootingStar | null = null;
    let nextShootingAt = 2500;
    let raf = 0;
    let lastTime = 0;

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      const scroll = window.scrollY;

      for (const star of stars) {
        const y = (((star.y - scroll * star.depth * PARALLAX) % height) + height) % height;
        const twinkle = reducedMotion ? 1 : 0.6 + 0.4 * Math.sin(time * 0.001 * star.speed + star.phase);
        ctx.globalAlpha = star.alpha * twinkle * globalAlpha;
        ctx.fillStyle = star.color;
        ctx.beginPath();
        ctx.arc(star.x, y, star.size, 0, Math.PI * 2);
        ctx.fill();
      }

      if (shooting) {
        const tailX = shooting.x - shooting.vx * 0.12;
        const tailY = shooting.y - shooting.vy * 0.12;
        const gradient = ctx.createLinearGradient(shooting.x, shooting.y, tailX, tailY);
        gradient.addColorStop(0, palette[0]);
        gradient.addColorStop(1, 'transparent');
        ctx.globalAlpha = Math.min(1, shooting.life * 2) * globalAlpha;
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(shooting.x, shooting.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    const tick = (time: number) => {
      const dt = Math.min(0.05, (time - (lastTime || time)) / 1000);
      lastTime = time;

      nextShootingAt -= dt * 1000;
      if (!shooting && nextShootingAt <= 0) {
        shooting = { x: Math.random() * width * 0.7, y: Math.random() * height * 0.4, vx: 620, vy: 260, life: 1 };
        nextShootingAt = 5000 + Math.random() * 7000;
      }
      if (shooting) {
        shooting.x += shooting.vx * dt;
        shooting.y += shooting.vy * dt;
        shooting.life -= dt * 1.1;
        if (shooting.life <= 0) shooting = null;
      }

      draw(time);
      raf = requestAnimationFrame(tick);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = createStars(width, height, palette);
      draw(performance.now());
    };

    const start = () => {
      cancelAnimationFrame(raf);
      lastTime = 0;
      raf = requestAnimationFrame(tick);
    };
    const onVisibility = () => (document.hidden ? cancelAnimationFrame(raf) : start());

    // Reduced motion: no animation loop, just redraw (parallax) on scroll.
    let scrollRaf = 0;
    const onScrollStatic = () => {
      cancelAnimationFrame(scrollRaf);
      scrollRaf = requestAnimationFrame(() => draw(0));
    };

    resize();
    window.addEventListener('resize', resize);
    if (reducedMotion) {
      window.addEventListener('scroll', onScrollStatic, { passive: true });
    } else {
      document.addEventListener('visibilitychange', onVisibility);
      start();
    }

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(scrollRaf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScrollStatic);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [theme, reducedMotion]);

  return <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />;
}
