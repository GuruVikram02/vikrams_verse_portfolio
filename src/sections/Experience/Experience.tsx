import { Briefcase, MapPin, Timer } from 'lucide-react';
import { roles } from '../../data/experience';
import { formatDuration } from '../../lib/format';
import { Reveal } from '../../components/ui/Reveal';
import { Section } from '../../components/ui/Section';
import type { Role, SectionProps } from '../../types/portfolio';
import styles from './Experience.module.css';

const totalMonths = roles.reduce((sum, r) => sum + r.durationMonths, 0);

export function Experience({ id }: SectionProps) {
  return (
    <Section
      id={id}
      eyebrow="Experience · Mission log"
      title="Product engineering across UI delivery, workflow systems and business-critical products."
      description={`${formatDuration(totalMonths)} across ${roles.length} roles, from internship to owning core features in enterprise products.`}
    >
      <ol className={styles.timeline}>
        {roles.map((role, index) => (
          <li key={role.id} className={styles.entry}>
            <span className={styles.node} aria-hidden="true">
              <Briefcase size={16} />
            </span>
            <Reveal delay={index * 0.05}>
              <RoleCard role={role} current={index === 0} />
            </Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}

function RoleCard({ role, current }: { role: Role; current: boolean }) {
  return (
    <article className={`card ${styles.card}`}>
      <header className={styles.header}>
        <div>
          <p className={styles.company}>
            {role.company}
            {current && <span className={styles.current}>Most recent</span>}
          </p>
          <h3 className={styles.role}>{role.title}</h3>
        </div>
        <ul className={styles.meta}>
          <li>
            <Timer size={14} aria-hidden="true" />
            {formatDuration(role.durationMonths)}
          </li>
          <li>
            <MapPin size={14} aria-hidden="true" />
            {role.location}
          </li>
          <li>{role.type}</li>
        </ul>
      </header>

      <div className={styles.missions}>
        {role.missions.map((mission) => (
          <section key={mission.name} className={styles.mission}>
            <h4>
              {mission.name}
              {mission.context && <span className={styles.context}>{mission.context}</span>}
            </h4>
            <ul className={styles.points}>
              {mission.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <ul className="chip-list" aria-label={`${mission.name} tech stack`}>
              {mission.stack.map((tech) => (
                <li key={tech} className="chip">
                  {tech}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </article>
  );
}
