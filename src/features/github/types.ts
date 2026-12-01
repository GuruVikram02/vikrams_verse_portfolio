/** Shape written by scripts/sync-github.mjs into src/data/github/pinned.json. */
export interface GithubSnapshot {
  username: string;
  source: 'graphql' | 'public-api';
  syncedAt: string;
  profile: { followers: number; publicRepos: number };
  repos: GithubRepo[];
}

export interface GithubRepo {
  name: string;
  owner: string;
  url: string;
  description: string | null;
  homepage: string | null;
  stars: number;
  forks: number;
  topics: string[];
  languages: { name: string; color: string; bytes: number }[];
}

/** Hand-written additions layered on top of synced GitHub data. */
export interface RepoOverride {
  title?: string;
  description?: string;
  tags?: string[];
  /** Live demo URL, if the repo has no homepage set on GitHub. */
  demo?: string;
}

/** What the UI renders: synced data merged with overrides. */
export interface GithubProject {
  name: string;
  title: string;
  url: string;
  description: string;
  demo: string | null;
  stars: number;
  forks: number;
  tags: string[];
  languages: { name: string; color: string; share: number }[];
}
