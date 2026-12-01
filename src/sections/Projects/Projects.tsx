import { ArrowUpRight } from 'lucide-react';
import { getGithubProjects, githubSnapshot } from '../../features/github/projects';
import { unlockAchievement } from '../../features/achievements/store';
import { GithubIcon } from '../../components/icons/GithubIcon';
import { Reveal } from '../../components/ui/Reveal';
import { Section } from '../../components/ui/Section';
import type { SectionProps } from '../../types/portfolio';
import { RepoCard } from './RepoCard';
import styles from './Projects.module.css';

const projects = getGithubProjects();
const profileUrl = `https://github.com/${githubSnapshot.username}`;
const syncedOn = new Date(githubSnapshot.syncedAt).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });

export function Projects({ id }: SectionProps) {
  const onOpen = () => unlockAchievement('source-diver');

  return (
    <Section
      id={id}
      eyebrow="Projects · Side quests"
      title="Things I’ve built on my own, straight from GitHub."
      description="Personal projects pinned on my GitHub profile, synced automatically at build time."
    >
      <Reveal className={`card ${styles.strip}`}>
        <span className={styles.stripIcon}>
          <GithubIcon size={22} />
        </span>
        <div className={styles.stripMain}>
          <strong>@{githubSnapshot.username}</strong>
          <span className="mono">synced {syncedOn}</span>
        </div>
        <dl className={styles.stats}>
          <div>
            <dt>Public repos</dt>
            <dd>{githubSnapshot.profile.publicRepos}</dd>
          </div>
          <div>
            <dt>Followers</dt>
            <dd>{githubSnapshot.profile.followers}</dd>
          </div>
          <div>
            <dt>Pinned</dt>
            <dd>{projects.length}</dd>
          </div>
        </dl>
        <a className="btn btn-ghost btn-sm" href={profileUrl} target="_blank" rel="noreferrer" onClick={onOpen}>
          View profile <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      </Reveal>

      {projects.length ? (
        <ul className={styles.grid}>
          {projects.map((project, index) => (
            <li key={project.name}>
              <Reveal className={styles.cell} delay={index * 0.06}>
                <RepoCard project={project} owner={githubSnapshot.username} onOpen={onOpen} />
              </Reveal>
            </li>
          ))}
        </ul>
      ) : (
        <p className={`card ${styles.empty}`}>
          Projects are loading from GitHub. In the meantime, browse them on{' '}
          <a href={profileUrl} target="_blank" rel="noreferrer">
            my profile
          </a>
          .
        </p>
      )}
    </Section>
  );
}
