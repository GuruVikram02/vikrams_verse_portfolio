import { useEffect, useRef, useState } from 'react';
import { Heart, Pause, Play, RotateCcw } from 'lucide-react';
import { storage } from '../../lib/storage';
import type { GameProps } from '../types';
import { BUGS, COLORS, CONFIG, POWER_UPS } from './config';
import { BugBlasterEngine } from './engine';
import type { BugKind, HudState } from './types';
import styles from './BugBlaster.module.css';

const HIGH_SCORE_KEY = 'gv:bug-blaster:best';
const INITIAL_HUD: HudState = { status: 'idle', score: 0, lives: CONFIG.lives, wave: 1, powerUp: null };

/** Thin React shell: owns the engine's lifecycle and renders HUD + overlays as DOM. */
export default function BugBlaster({ onEvent }: GameProps) {
  const screenRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<BugBlasterEngine | null>(null);
  const [hud, setHud] = useState<HudState>(INITIAL_HUD);
  const [best, setBest] = useState(() => storage.get<number>(HIGH_SCORE_KEY) ?? 0);
  const [newBest, setNewBest] = useState(false);

  useEffect(() => {
    const screen = screenRef.current;
    const canvas = canvasRef.current;
    if (!screen || !canvas) return;

    const engine = new BugBlasterEngine(canvas, setHud);
    engineRef.current = engine;

    const resizeObserver = new ResizeObserver(([entry]) => {
      engine.resize(entry.contentRect.width, entry.contentRect.height);
    });
    resizeObserver.observe(screen);

    // Auto-pause when scrolled away or the tab is hidden.
    const visibilityObserver = new IntersectionObserver(([entry]) => !entry.isIntersecting && engine.pause(), {
      threshold: 0.25,
    });
    visibilityObserver.observe(screen);
    const onHidden = () => document.hidden && engine.pause();
    document.addEventListener('visibilitychange', onHidden);

    return () => {
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      document.removeEventListener('visibilitychange', onHidden);
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (hud.score > 0) onEvent?.({ type: 'score', score: hud.score });
  }, [hud.score, onEvent]);

  useEffect(() => {
    if (hud.status !== 'over' || hud.score <= best) return;
    setBest(hud.score);
    setNewBest(true);
    storage.set(HIGH_SCORE_KEY, hud.score);
  }, [hud.status, hud.score, best]);

  const start = () => {
    setNewBest(false);
    engineRef.current?.start();
  };

  const { status } = hud;

  return (
    <div className={styles.wrap}>
      <div className={styles.hud} aria-live="off">
        <span className={styles.stat}>
          SCORE <strong>{hud.score}</strong>
        </span>
        <span className={styles.stat}>
          WAVE <strong>{hud.wave}</strong>
        </span>
        <span className={styles.stat}>
          BEST <strong>{best}</strong>
        </span>
        {hud.powerUp && (
          <span className={styles.power} style={{ color: COLORS[hud.powerUp] }}>
            {POWER_UPS[hud.powerUp].badge} active
          </span>
        )}
        <span className={styles.lives} aria-label={`${hud.lives} lives left`}>
          {Array.from({ length: CONFIG.lives }, (_, i) => (
            <Heart key={i} size={14} className={i < hud.lives ? styles.lifeOn : styles.lifeOff} aria-hidden="true" />
          ))}
        </span>
        {(status === 'running' || status === 'paused') && (
          <button
            type="button"
            className={styles.pauseBtn}
            onClick={() => engineRef.current?.togglePause()}
            aria-label={status === 'running' ? 'Pause game' : 'Resume game'}
          >
            {status === 'running' ? <Pause size={14} /> : <Play size={14} />}
          </button>
        )}
      </div>

      <div ref={screenRef} className={styles.screen}>
        <canvas
          ref={canvasRef}
          className={styles.canvas}
          tabIndex={0}
          aria-label="Bug Blaster game. Move with arrow keys or A and D, or drag with mouse or finger. Your ship fires automatically. Press P to pause."
        />

        {status !== 'running' && (
          <div className={styles.overlay}>
            {status === 'idle' && (
              <>
                <h3>Bug Blaster</h3>
                <p>Production bugs are incoming. Squash them before they ship.</p>
                <ul className={styles.legend}>
                  {(Object.keys(BUGS) as BugKind[]).map((kind) => (
                    <li key={kind}>
                      <span style={{ background: COLORS[kind] }} aria-hidden="true" />
                      {BUGS[kind].label} · {BUGS[kind].score} pts
                    </li>
                  ))}
                </ul>
                <button type="button" className="btn btn-primary" onClick={start}>
                  <Play size={16} aria-hidden="true" /> Launch
                </button>
                <p className={styles.controls}>
                  ← → / A D or drag to steer · auto-fire · P to pause
                  <br />
                  Grab <b style={{ color: COLORS.shield }}>UT</b> for a shield and <b style={{ color: COLORS.rapid }}>CI</b> for rapid fire.
                </p>
              </>
            )}
            {status === 'paused' && (
              <>
                <h3>Paused</h3>
                <button type="button" className="btn btn-primary" onClick={() => engineRef.current?.resume()}>
                  <Play size={16} aria-hidden="true" /> Resume
                </button>
              </>
            )}
            {status === 'over' && (
              <>
                <h3>Incident report</h3>
                <p className={styles.final}>
                  {hud.score} <span>pts · wave {hud.wave}</span>
                </p>
                {newBest && <p className={styles.newBest}>New personal best!</p>}
                <button type="button" className="btn btn-primary" onClick={start}>
                  <RotateCcw size={16} aria-hidden="true" /> Redeploy
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
