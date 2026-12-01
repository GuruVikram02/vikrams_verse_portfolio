import { projects } from '../../data/projects';
import { Reveal } from '../../components/ui/Reveal';
import { Section } from '../../components/ui/Section';
import type { SectionProps } from '../../types/portfolio';
import { ProjectCard } from './ProjectCard';
import styles from './Projects.module.css';

export function Projects({ id }: SectionProps) {
  return (
    <Section
      id={id}
      eyebrow="Projects · Featured missions"
      title="Product work built around workflow clarity, scale and real-world business value."
      description="Open a mission brief to see the problem, my approach and the stack behind each one."
    >
      <div className={styles.grid}>
        {projects.map((project, index) => (
          <Reveal key={project.id} className={project.featured ? styles.featured : undefined} delay={index * 0.06}>
            <ProjectCard project={project} />
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
