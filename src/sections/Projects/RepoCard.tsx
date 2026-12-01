import { ArrowUpRight, FolderGit2, GitFork, Globe, Star } from 'lucide-react';
import type { GithubProject } from '../../features/github/types';
import styles from './Projects.module.css';

interface RepoCardProps {
  project: GithubProject;
  owner: string;
  onOpen?: () => void;
}

const percent = (share: number) => `${Math.max(1, Math.round(share * 100))}%`;

export function RepoCard({ project, owner, onOpen }: RepoCardProps) {
  const { title, name, url, description, demo, stars, forks, tags, languages } = project;

  return (
    <article className={`card ${styles.card}`}>
      <header className={styles.cardHead}>
        <span className={styles.repoIcon}>
          <FolderGit2 size={18} aria-hidden="true" />
        </span>
        <span className={styles.slug}>
          {owner}/<strong>{name}</strong>
        </span>
      </header>

      <h3 className={styles.title}>{title}</h3>
      <p className={styles.description}>{description}</p>

      {tags.length > 0 && (
        <ul className="chip-list" aria-label="Tags">
          {tags.map((tag) => (
            <li key={tag} className="chip">
              {tag}
            </li>
          ))}
        </ul>
      )}

      {languages.length > 0 && (
        <div className={styles.languages}>
          <div
            className={styles.langBar}
            role="img"
            aria-label={`Languages: ${languages.map((l) => `${l.name} ${percent(l.share)}`).join(', ')}`}
          >
            {languages.map((l) => (
              <span key={l.name} style={{ width: `${l.share * 100}%`, background: l.color }} />
            ))}
          </div>
          <ul className={styles.langLegend} aria-hidden="true">
            {languages.slice(0, 3).map((l) => (
              <li key={l.name}>
                <span style={{ background: l.color }} />
                {l.name} <em>{percent(l.share)}</em>
              </li>
            ))}
          </ul>
        </div>
      )}

      <footer className={styles.cardFoot}>
        <span className={styles.counts}>
          {stars > 0 && (
            <span title="Stars">
              <Star size={14} aria-hidden="true" /> {stars}
            </span>
          )}
          {forks > 0 && (
            <span title="Forks">
              <GitFork size={14} aria-hidden="true" /> {forks}
            </span>
          )}
        </span>
        <span className={styles.links}>
          {demo && (
            <a href={demo} target="_blank" rel="noreferrer" onClick={onOpen}>
              <Globe size={14} aria-hidden="true" /> Live
            </a>
          )}
          <a href={url} target="_blank" rel="noreferrer" onClick={onOpen} aria-label={`View ${title} source code on GitHub`}>
            Code <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </span>
      </footer>
    </article>
  );
}
