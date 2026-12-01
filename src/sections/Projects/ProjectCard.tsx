import { useId, useState } from 'react';
import { ChevronDown, Star } from 'lucide-react';
import { unlockAchievement } from '../../features/achievements/store';
import type { Project } from '../../types/portfolio';
import styles from './Projects.module.css';

export function ProjectCard({ project }: { project: Project }) {
  const [open, setOpen] = useState(false);
  const briefId = useId();

  const toggle = () => {
    setOpen((o) => !o);
    unlockAchievement('debrief');
  };

  return (
    <article className={`card accent-${project.accent} ${styles.card}`} data-open={open}>
      <div className={styles.top}>
        <span className={styles.badge}>{project.badge}</span>
        {project.featured && (
          <span className={styles.featuredTag}>
            <Star size={12} aria-hidden="true" /> Featured
          </span>
        )}
      </div>

      <h3 className={styles.title}>{project.title}</h3>
      <p className={styles.summary}>{project.summary}</p>

      <ul className={styles.features} aria-label="Key features">
        {project.features.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>

      <div id={briefId} className={styles.brief} aria-hidden={!open}>
        <div className={styles.briefInner}>
          <h4>The challenge</h4>
          <p>{project.challenge}</p>
          <h4>What I did</h4>
          <ul className={styles.approach}>
            {project.approach.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </div>
      </div>

      <footer className={styles.footer}>
        <ul className="chip-list" aria-label="Tech stack">
          {project.stack.map((tech) => (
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
