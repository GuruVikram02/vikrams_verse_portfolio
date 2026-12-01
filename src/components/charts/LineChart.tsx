import { useId } from 'react';
import { motion } from 'motion/react';
import type { TelemetryPoint } from '../../types/portfolio';
import styles from './LineChart.module.css';

interface LineChartProps {
  points: TelemetryPoint[];
  max?: number;
  label: string;
}

const WIDTH = 560;
const HEIGHT = 240;
const PAD = { top: 26, right: 24, bottom: 34, left: 36 };
const GRID_STEPS = [20, 40, 60, 80, 100];

/** Dependency-free SVG line chart with an animated draw-in and area fill. */
export function LineChart({ points, max = 100, label }: LineChartProps) {
  const uid = useId().replace(/:/g, '');
  const strokeId = `stroke-${uid}`;
  const fillId = `fill-${uid}`;
  const innerW = WIDTH - PAD.left - PAD.right;
  const innerH = HEIGHT - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (points.length > 1 ? (i * innerW) / (points.length - 1) : innerW / 2);
  const y = (v: number) => PAD.top + innerH - (v / max) * innerH;

  const coords = points.map((p, i) => ({ ...p, cx: x(i), cy: y(p.value) }));
  const line = coords.map((c, i) => `${i ? 'L' : 'M'}${c.cx},${c.cy}`).join(' ');
  const area = `${line} L${coords[coords.length - 1].cx},${PAD.top + innerH} L${coords[0].cx},${PAD.top + innerH} Z`;
  const key = points.map((p) => `${p.label}${p.value}`).join('|');

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className={styles.svg}
      role="img"
      aria-label={`${label}: ${points.map((p) => `${p.label} ${p.value}`).join(', ')}`}
    >
      <defs>
        <linearGradient id={strokeId} x1="0" x2="1">
          <stop offset="0%" stopColor="var(--accent-aurora)" />
          <stop offset="100%" stopColor="var(--accent-nebula)" />
        </linearGradient>
        <linearGradient id={fillId} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="var(--accent-nebula)" stopOpacity="0.32" />
          <stop offset="100%" stopColor="var(--accent-nebula)" stopOpacity="0" />
        </linearGradient>
      </defs>

      <g className={styles.grid}>
        {GRID_STEPS.map((step) => (
          <g key={step}>
            <line x1={PAD.left} x2={WIDTH - PAD.right} y1={y(step)} y2={y(step)} />
            <text x={PAD.left - 8} y={y(step) + 4} textAnchor="end">
              {step}
            </text>
          </g>
        ))}
      </g>

      <motion.path
        key={`area-${key}`}
        d={area}
        fill={`url(#${fillId})`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.3 }}
      />
      <motion.path
        key={`line-${key}`}
        d={line}
        className={styles.line}
        stroke={`url(#${strokeId})`}
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.9, ease: 'easeInOut' }}
      />

      {coords.map((c, i) => (
        <motion.g
          key={`${key}-${c.label}`}
          initial={{ opacity: 0, scale: 0.4 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15 + i * 0.12 }}
          style={{ transformOrigin: `${c.cx}px ${c.cy}px` }}
        >
          <circle cx={c.cx} cy={c.cy} r={6} className={styles.point} />
          <text x={c.cx} y={c.cy - 13} textAnchor="middle" className={styles.value}>
            {c.value}
          </text>
          <text x={c.cx} y={HEIGHT - 10} textAnchor="middle" className={styles.axisLabel}>
            {c.label}
          </text>
        </motion.g>
      ))}
    </svg>
  );
}
