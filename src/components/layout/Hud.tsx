import { Moon, Sun } from 'lucide-react';
import { motion, useScroll, useSpring } from 'motion/react';
import { useTheme } from '../../app/themeContext';
import { profile } from '../../data/profile';
import { AchievementPanel } from '../../features/achievements/AchievementPanel';
import { unlockAchievement } from '../../features/achievements/store';
import styles from './Hud.module.css';

/** Fixed top bar: brand, XP/achievements, theme toggle and a scroll-progress "fuel line". */
export function Hud() {
  const { theme, toggleTheme } = useTheme();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });

  const onToggleTheme = () => {
    toggleTheme();
    unlockAchievement('stargazer');
  };

  const nextTheme = theme === 'dark' ? 'light' : 'dark';

  return (
    <header className={styles.hud}>
      <div className={`container ${styles.inner}`}>
        <a href="#home" className={styles.brand} aria-label={`${profile.name}, back to top`}>
          <span className={styles.logo} aria-hidden="true">
            {profile.initials}
          </span>
          <span className={styles.brandText}>
            {profile.firstName}
            <span className={styles.brandDot}>.</span>
          </span>
        </a>

        <div className={styles.actions}>
          <AchievementPanel />
          <button
            type="button"
            className={styles.iconButton}
            onClick={onToggleTheme}
            aria-label={`Switch to ${nextTheme} theme`}
            title={`Switch to ${nextTheme} theme`}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </div>
      <motion.div className={styles.progress} style={{ scaleX: progress }} aria-hidden="true" />
    </header>
  );
}
