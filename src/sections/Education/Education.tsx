import { CalendarRange, GraduationCap, MapPin } from 'lucide-react';
import { education } from '../../data/credentials';
import { Reveal } from '../../components/ui/Reveal';
import { Section } from '../../components/ui/Section';
import type { SectionProps } from '../../types/portfolio';
import styles from './Education.module.css';

export function Education({ id }: SectionProps) {
  return (
    <Section id={id} eyebrow="Education · Training grounds" title="Academic foundation in computer and communication engineering.">
      <Reveal className={`card ${styles.card}`}>
        <span className={styles.icon}>
          <GraduationCap size={26} aria-hidden="true" />
        </span>
        <div className={styles.main}>
          <p className={styles.degree}>{education.degree}</p>
          <h3>{education.field}</h3>
          <p className={styles.school}>{education.institution}</p>
        </div>
        <ul className={styles.meta}>
          <li>
            <CalendarRange size={15} aria-hidden="true" /> {education.period}
          </li>
          <li>
            <MapPin size={15} aria-hidden="true" /> {education.location}
          </li>
          <li className={styles.grade}>{education.grade}</li>
        </ul>
      </Reveal>
    </Section>
  );
}
