import { ArrowRight, ChevronDown } from 'lucide-react';
import { heroLead, heroStats, profile } from '../../data/profile';
import { GithubIcon } from '../../components/icons/GithubIcon';
import { OrbitSystem } from '../../components/space/OrbitSystem';
import { Reveal } from '../../components/ui/Reveal';
import type { SectionProps } from '../../types/portfolio';
import styles from './Hero.module.css';

export function Hero({ id }: SectionProps) {
  return (
    <section id={id} className={styles.hero} aria-labelledby={`${id}-title`}>
      <div className={`container ${styles.grid}`}>
        <Reveal className={styles.copy}>
          <p className={styles.status}>
            <span className={styles.pulse} aria-hidden="true" />
            {profile.availability}
          </p>

          <p className={styles.hello}>
            Hi, I’m {profile.name} <span className={styles.wave} aria-hidden="true">👋</span>
          </p>
          <h1 id={`${id}-title`} className={styles.title}>
            Full stack developer building <span className="gradient-text">data-heavy products</span>.
          </h1>
          <p className={styles.lead}>{heroLead}</p>

          <div className={styles.ctaRow}>
            <a className="btn btn-primary" href="#work">
              View my work <ArrowRight size={17} aria-hidden="true" />
            </a>
            <a className="btn btn-ghost" href="#contact">
              Contact me
            </a>
            <a className="btn btn-ghost" href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub profile">
              <GithubIcon size={17} /> GitHub
            </a>
          </div>

          <ul className={styles.stats} aria-label="Career highlights">
            {heroStats.map((stat) => (
              <li key={stat.label}>
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal className={styles.visual} delay={0.15}>
          <OrbitSystem />
        </Reveal>
      </div>

      <a href="#about" className={styles.scrollCue}>
        <span className="mono">scroll to launch</span>
        <ChevronDown size={16} aria-hidden="true" />
      </a>
    </section>
  );
}
