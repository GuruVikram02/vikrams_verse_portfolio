import { caseStudies } from '../../data/caseStudies';
import { Reveal } from '../../components/ui/Reveal';
import { Section } from '../../components/ui/Section';
import type { SectionProps } from '../../types/portfolio';
import { CaseStudyCard } from './CaseStudyCard';
import styles from './Work.module.css';

export function Work({ id }: SectionProps) {
  return (
    <Section
      id={id}
      eyebrow="Work · Featured missions"
      title="Production work built around workflow clarity, scale and real business value."
      description="Case studies from my professional work. Open a mission brief to see the problem, my approach and the stack."
    >
      <div className={styles.grid}>
        {caseStudies.map((study, index) => (
          <Reveal key={study.id} className={study.featured ? styles.featured : undefined} delay={index * 0.06}>
            <CaseStudyCard study={study} />
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
