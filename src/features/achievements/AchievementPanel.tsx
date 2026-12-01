import { useEffect, useId, useRef, useState } from 'react';
import { Lock, Trophy } from 'lucide-react';
import { ACHIEVEMENTS } from './definitions';
import { resetAchievements, useAchievements } from './store';
import styles from './Achievements.module.css';

/** HUD widget: level + XP bar that opens a list of all achievements. */
export function AchievementPanel() {
  const { unlocked, unlockedCount, level, levelProgress, xp } = useAchievements();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className={styles.panelRoot} ref={rootRef}>
      <button
        type="button"
        className={styles.levelButton}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
      >
        <span className={styles.level}>LV {level}</span>
        <span className={styles.xpTrack} aria-hidden="true">
          <span className={styles.xpFill} style={{ transform: `scaleX(${levelProgress})` }} />
        </span>
        <span className={styles.trophyCount}>
          <Trophy size={14} />
          {unlockedCount}/{ACHIEVEMENTS.length}
        </span>
        <span className="visually-hidden">Show achievements</span>
      </button>

      {open && (
        <div id={panelId} className={`card ${styles.panel}`} role="dialog" aria-label="Achievements">
          <div className={styles.panelHeader}>
            <div>
              <p className="eyebrow">Achievements</p>
              <p className={styles.panelXp}>{xp} XP collected</p>
            </div>
            {unlockedCount > 0 && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={resetAchievements}>
                Reset
              </button>
            )}
          </div>
          <ul className={styles.list}>
            {ACHIEVEMENTS.map((a) => {
              const done = Boolean(unlocked[a.id]);
              return (
                <li key={a.id} className={done ? styles.itemDone : styles.item}>
                  <span className={styles.itemIcon}>{done ? <Trophy size={15} /> : <Lock size={14} />}</span>
                  <span>
                    <strong>{a.title}</strong>
                    <span className={styles.itemDesc}>{a.description}</span>
                  </span>
                  <span className={styles.itemXp}>+{a.xp}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
