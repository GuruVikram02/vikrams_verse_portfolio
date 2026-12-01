import snapshotJson from '../../data/github/pinned.json';
import { hiddenRepos, repoOverrides } from '../../data/githubProjects';
import type { GithubProject, GithubRepo, GithubSnapshot } from './types';

export const githubSnapshot = snapshotJson as GithubSnapshot;

/** "Crypto_Currency_PriceTracker" → "Crypto Currency Price Tracker" */
export function prettifyRepoName(name: string): string {
  return name
    .replace(/[-_]+/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

function toProject(repo: GithubRepo): GithubProject {
  const override = repoOverrides[repo.name] ?? {};
  const totalBytes = repo.languages.reduce((sum, l) => sum + l.bytes, 0) || 1;

  return {
    name: repo.name,
    title: override.title ?? prettifyRepoName(repo.name),
    url: repo.url,
    description: override.description ?? repo.description?.trim() ?? 'No description yet.',
    demo: override.demo ?? repo.homepage,
    stars: repo.stars,
    forks: repo.forks,
    tags: override.tags ?? repo.topics,
    languages: repo.languages.map((l) => ({ name: l.name, color: l.color, share: l.bytes / totalBytes })),
  };
}

/** Pinned repos in GitHub pin order, minus hidden ones, merged with curation. */
export function getGithubProjects(snapshot: GithubSnapshot = githubSnapshot): GithubProject[] {
  const hidden = new Set(hiddenRepos);
  return snapshot.repos.filter((r) => !hidden.has(r.name)).map(toProject);
}
