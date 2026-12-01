import type { ReactNode } from 'react';
import { Reveal } from './Reveal';
import styles from './Section.module.css';

interface SectionProps {
  id: string;
  /** Short label, e.g. "Experience · Mission log". */
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** Shared section shell: anchor, consistent spacing and an animated heading. */
export function Section({ id, eyebrow, title, description, children, className = '' }: SectionProps) {
  const headingId = `${id}-heading`;
  return (
    <section id={id} aria-labelledby={headingId} className={`${styles.section} ${className}`}>
      <div className="container">
        <Reveal className={styles.heading}>
          <p className="eyebrow">{eyebrow}</p>
          <h2 id={headingId} className={styles.title}>
            {title}
          </h2>
          {description && <p className={styles.description}>{description}</p>}
        </Reveal>
        {children}
      </div>
    </section>
  );
}
