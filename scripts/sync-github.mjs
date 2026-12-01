#!/usr/bin/env node
/**
 * Syncs pinned GitHub repositories into src/data/github/pinned.json.
 *
 * Strategy:
 *   1. GITHUB_TOKEN set → GraphQL `pinnedItems` (official API, exact pin order).
 *   2. No token        → read pin names from the public profile page, then
 *                         fetch details from the REST API (13 unauthenticated calls).
 *
 * Runs automatically before `npm run build` (see "prebuild" in package.json).
 * It NEVER fails the build: on any error it keeps the last committed snapshot.
 *
 * Usage:  npm run sync:github           (GITHUB_USERNAME / GITHUB_TOKEN optional)
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const USERNAME = process.env.GITHUB_USERNAME ?? 'GuruVikram02';
const TOKEN = process.env.GITHUB_TOKEN;
const MAX_PINS = 6;
const OUT_FILE = fileURLToPath(new URL('../src/data/github/pinned.json', import.meta.url));
const HEADERS = { 'User-Agent': 'vikrams-verse-portfolio', Accept: 'application/vnd.github+json' };

/** Subset of GitHub Linguist colours, used when the REST API (which has none) is the source. */
const LANGUAGE_COLORS = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  Python: '#3572A5',
  Java: '#b07219',
  Rust: '#dea584',
  HTML: '#e34c26',
  CSS: '#563d7c',
  SCSS: '#c6538c',
  Less: '#1d365d',
  'Jupyter Notebook': '#DA5B0B',
  Shell: '#89e051',
  Go: '#00ADD8',
};
const FALLBACK_COLOR = '#8b93ff';

async function getJson(url, init = {}) {
  const res = await fetch(url, { ...init, headers: { ...HEADERS, ...init.headers } });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`);
  return res.json();
}

// ---------- Strategy 1: GraphQL (token) ----------
async function fromGraphql() {
  const query = `query ($login: String!) {
    user(login: $login) {
      followers { totalCount }
      repositories(privacy: PUBLIC) { totalCount }
      pinnedItems(first: ${MAX_PINS}, types: REPOSITORY) {
        nodes { ... on Repository {
          name url description homepageUrl stargazerCount forkCount
          owner { login }
          repositoryTopics(first: 8) { nodes { topic { name } } }
          languages(first: 6, orderBy: { field: SIZE, direction: DESC }) { edges { size node { name color } } }
        } }
      }
    }
  }`;
  const { data, errors } = await getJson('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { login: USERNAME } }),
  });
  if (errors?.length) throw new Error(errors[0].message);

  const { user } = data;
  return {
    profile: { followers: user.followers.totalCount, publicRepos: user.repositories.totalCount },
    repos: user.pinnedItems.nodes.map((n) => ({
      name: n.name,
      owner: n.owner.login,
      url: n.url,
      description: n.description,
      homepage: n.homepageUrl || null,
      stars: n.stargazerCount,
      forks: n.forkCount,
      topics: n.repositoryTopics.nodes.map((t) => t.topic.name),
      languages: n.languages.edges.map((e) => ({ name: e.node.name, color: e.node.color ?? FALLBACK_COLOR, bytes: e.size })),
    })),
  };
}

// ---------- Strategy 2: public profile + REST (no token) ----------
async function pinnedNamesFromProfile() {
  const res = await fetch(`https://github.com/${USERNAME}`, { headers: { 'User-Agent': HEADERS['User-Agent'] } });
  if (!res.ok) throw new Error(`${res.status} loading profile page`);
  const html = await res.text();
  const start = html.indexOf('js-pinned-items-reorder-container');
  if (start < 0) throw new Error('Pinned section not found on profile page (markup may have changed)');
  const section = html.slice(start, html.indexOf('</ol>', start));
  // Only repos owned by the user; links like /user/repo/stargazers are excluded by the closing quote.
  const pattern = new RegExp(`href="/${USERNAME}/([A-Za-z0-9._-]+)"`, 'g');
  return [...new Set([...section.matchAll(pattern)].map((m) => m[1]))].slice(0, MAX_PINS);
}

async function fromPublicApi() {
  const names = await pinnedNamesFromProfile();
  if (!names.length) throw new Error('No pinned repositories found');
  const api = `https://api.github.com`;
  const user = await getJson(`${api}/users/${USERNAME}`);

  const repos = await Promise.all(
    names.map(async (name) => {
      const [repo, langs] = await Promise.all([
        getJson(`${api}/repos/${USERNAME}/${name}`),
        getJson(`${api}/repos/${USERNAME}/${name}/languages`),
      ]);
      return {
        name: repo.name,
        owner: repo.owner.login,
        url: repo.html_url,
        description: repo.description,
        homepage: repo.homepage || null,
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        topics: repo.topics ?? [],
        languages: Object.entries(langs)
          .sort(([, a], [, b]) => b - a)
          .slice(0, 6)
          .map(([lang, bytes]) => ({ name: lang, color: LANGUAGE_COLORS[lang] ?? FALLBACK_COLOR, bytes })),
      };
    }),
  );
  return { profile: { followers: user.followers, publicRepos: user.public_repos }, repos };
}

// ---------- Main ----------
async function main() {
  const source = TOKEN ? 'graphql' : 'public-api';
  try {
    const result = TOKEN ? await fromGraphql() : await fromPublicApi();
    if (!result.repos.length) throw new Error('GitHub returned no pinned repositories');

    const snapshot = { username: USERNAME, source, syncedAt: new Date().toISOString(), ...result };
    await mkdir(dirname(OUT_FILE), { recursive: true });
    await writeFile(OUT_FILE, `${JSON.stringify(snapshot, null, 2)}\n`);
    console.log(`[sync-github] ${result.repos.length} pinned repos synced via ${source}: ${result.repos.map((r) => r.name).join(', ')}`);
  } catch (error) {
    const hasSnapshot = await readFile(OUT_FILE, 'utf8').then(() => true, () => false);
    console.warn(`[sync-github] Sync skipped (${error.message}). ${hasSnapshot ? 'Keeping the existing snapshot.' : 'No snapshot exists yet; the Projects section will show its empty state.'}`);
  }
}

main();
