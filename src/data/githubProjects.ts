import type { RepoOverride } from '../features/github/types';

/**
 * Curation for the Projects section. The pins themselves (which repos, their
 * order, stars, languages) are synced from GitHub. This file only adds what
 * GitHub can't provide: readable titles, descriptions for repos without one,
 * and tags. Keys are repo names exactly as on GitHub.
 */

/** Pinned repos to leave out, e.g. the profile README repo. */
export const hiddenRepos: string[] = ['GuruVikram02'];

export const repoOverrides: Record<string, RepoOverride> = {
  Crypto_Currency_PriceTracker: {
    title: 'Crypto Price Tracker (IoT)',
    description:
      'Polls the CryptoCompare API for the live BTC/INR price; when it crosses a set selling price, sends an SMS alert via Twilio and switches on a Bolt IoT device.',
    tags: ['Python', 'IoT', 'REST API', 'Twilio'],
  },
  'Expense-Tracker': {
    title: 'Expense Tracker',
    description:
      'React app for logging expenses, with a new-expense form, filtering and a spending chart, built from small reusable components.',
    tags: ['React', 'JavaScript', 'Components', 'State'],
  },
  'Investment-calculator': {
    title: 'Investment Calculator',
    description:
      'React app that projects savings growth year by year from current savings, yearly contribution, expected return and duration, shown in a results table.',
    tags: ['React', 'Forms', 'Financial logic'],
  },
  Pbivix_Tutorial: {
    title: 'Power BI Custom Visual',
    description:
      'A custom Power BI visual built with the Power BI Visuals SDK (pbiviz), TypeScript and D3, following the official documentation.',
    tags: ['TypeScript', 'D3.js', 'Power BI SDK'],
  },
  'TIC-TAC-TOE': {
    title: 'Tic-Tac-Toe (Python)',
    description:
      'Two-player tic-tac-toe in Python: board rendering, input validation, win and draw detection, and a replay loop.',
    tags: ['Python', 'Jupyter', 'Game logic'],
  },
};
