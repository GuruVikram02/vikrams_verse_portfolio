import { credentials } from '../../data/credentials';
import { Reveal } from '../../components/ui/Reveal';
import { Section } from '../../components/ui/Section';
import type { SectionProps } from '../../types/portfolio';
import styles from './Recognition.module.css';

export function Recognition({ id }: SectionProps) {
  return (
    <Section
      id={id}
      eyebrow="Recognition · Trophies"
      title="Benchmarks that reflect curiosity, consistency and strong engineering thinking."
    >
      <ul className={styles.grid}>
        {credentials.map(({ icon: Icon, kicker, title, description }, index) => (
          <li key={title}>
            <Reveal className={`card ${styles.card}`} delay={index * 0.08}>
              <span className={styles.icon}>
                <Icon size={24} aria-hidden="true" />
              </span>
              <span className={styles.kicker}>{kicker}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}
