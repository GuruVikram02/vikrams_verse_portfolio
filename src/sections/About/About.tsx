import { aboutHighlights, aboutParagraphs, principles } from '../../data/profile';
import { Reveal } from '../../components/ui/Reveal';
import { Section } from '../../components/ui/Section';
import type { SectionProps } from '../../types/portfolio';
import { TerminalLog } from './TerminalLog';
import styles from './About.module.css';

export function About({ id }: SectionProps) {
  return (
    <Section
      id={id}
      eyebrow="About · Pilot profile"
      title="I build products end to end: clean interfaces, reliable APIs, built to scale."
    >
      <div className={styles.grid}>
        <Reveal className={styles.copy}>
          {aboutParagraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 24)}>{paragraph}</p>
          ))}
          <dl className={styles.highlights}>
            {aboutHighlights.map((h) => (
              <div key={h.label} className={styles.highlight}>
                <dt>{h.label}</dt>
                <dd>{h.text}</dd>
              </div>
            ))}
          </dl>
        </Reveal>

        <Reveal delay={0.1}>
          <TerminalLog />
        </Reveal>
      </div>

      <Reveal className={styles.manualHeading}>
        <h3>Flight manual</h3>
        <p>How I approach engineering on a product team.</p>
      </Reveal>
      <ul className={styles.principles}>
        {principles.map(({ icon: Icon, title, description }, index) => (
          <li key={title}>
            <Reveal className={`card ${styles.principle}`} delay={index * 0.05}>
              <span className={styles.principleIcon}>
                <Icon size={20} aria-hidden="true" />
              </span>
              <h4>{title}</h4>
              <p>{description}</p>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}
