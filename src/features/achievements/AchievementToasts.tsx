import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Trophy } from 'lucide-react';
import { getAchievement } from './definitions';
import { dismissToast, useAchievements } from './store';
import styles from './Achievements.module.css';

const TOAST_MS = 4200;

/** Shows one toast at a time; queued unlocks play in order. */
export function AchievementToasts() {
  const { toasts } = useAchievements();
  const current = toasts[0];

  useEffect(() => {
    if (!current) return;
    const timer = window.setTimeout(() => dismissToast(current), TOAST_MS);
    return () => window.clearTimeout(timer);
  }, [current]);

  const achievement = current ? getAchievement(current) : null;

  return (
    <div className={styles.toastRegion} role="status" aria-live="polite">
      <AnimatePresence mode="wait">
        {current && achievement && (
          <motion.button
            key={achievement.id}
            type="button"
            className={styles.toast}
            onClick={() => dismissToast(current)}
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
          >
            <span className={styles.toastIcon}>
              <Trophy size={18} />
            </span>
            <span className={styles.toastBody}>
              <span className={styles.toastKicker}>Achievement unlocked · +{achievement.xp} XP</span>
              <strong>{achievement.title}</strong>
              <span className={styles.toastDesc}>{achievement.description}</span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
