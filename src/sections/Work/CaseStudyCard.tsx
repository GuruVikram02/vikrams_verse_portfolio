import { useId, useState } from 'react';
import { ChevronDown, Star } from 'lucide-react';
import { unlockAchievement } from '../../features/achievements/store';
import type { CaseStudy } from '../../types/portfolio';
import styles from './Work.module.css';

export function CaseStudyCard({ study }: { study: CaseStudy }) {
  const [open, setOpen] = useState(false);
  const briefId = useId();

  const toggle = () => {
    setOpen((o) => !o);
    unlockAchievement('debrief');
  };

  return (
    <article className={`card accent-${study.accent} ${styles.card}`} data-open={open}>
      <div className={styles.top}>
        <span className={styles.badge}>{study.badge}</span>
        {study.featured && (
          <span className={styles.featuredTag}>
            <Star size={12} aria-hidden="true" /> Featured
          </span>
        )}
      </div>

      <h3 className={styles.title}>{study.title}</h3>
      <p className={styles.summary}>{study.summary}</p>

      <ul className={styles.features} aria-label="Key features">
        {study.features.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>

      <div id={briefId} className={styles.brief} aria-hidden={!open}>
        <div className={styles.briefInner}>
          <h4>The challenge</h4>
          <p>{study.challenge}</p>
          <h4>What I did</h4>
          <ul className={styles.approach}>
            {study.approach.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </div>
      </div>

      <footer className={styles.footer}>
        <ul className="chip-list" aria-label="Tech stack">
          {study.stack.map((tech) => (
            <li key={tech} className="chip">
              {tech}
            </li>
          ))}
        </ul>
        <button type="button" className={styles.toggle} onClick={toggle} aria-expanded={open} aria-controls={briefId}>
          {open ? 'Close brief' : 'Mission brief'}
          <ChevronDown size={16} aria-hidden="true" />
        </button>
      </footer>
    </article>
  );
}
