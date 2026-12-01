import { profile } from '../../data/profile';
import { ACHIEVEMENTS } from '../../features/achievements/definitions';
import styles from './Footer.module.css';

const BUILT_WITH = ['React 19', 'TypeScript', 'Vite', 'Motion', 'Canvas 2D', 'CSS Modules'];

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <div>
          <p>
            © {new Date().getFullYear()} {profile.name}. Designed and engineered from scratch.
          </p>
          <p className={styles.hint}>
            Psst: {ACHIEVEMENTS.length} achievements are hidden across this site. Check your level in the top bar.
          </p>
        </div>
        <ul className={styles.stack} aria-label="Built with">
          {BUILT_WITH.map((tech) => (
            <li key={tech} className="chip">
              {tech}
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
