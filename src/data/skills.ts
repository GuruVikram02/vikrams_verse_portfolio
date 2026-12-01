import type { OrbitRing, SkillCategory, TelemetryChannel } from '../types/portfolio';

export const skillCategories: SkillCategory[] = [
  {
    id: 'frontend',
    title: 'Frontend',
    description:
      'Interfaces built around clarity, usability, reusable components and predictable state.',
    items: ['React', 'TypeScript', 'Redux', 'Formik', 'Zod', 'HTML / CSS', 'Responsive UI'],
  },
  {
    id: 'backend',
    title: 'Backend & APIs',
    description:
      'The server side of a feature: APIs, business logic, scheduled jobs and the data operations behind the UI.',
    items: ['Node.js', 'REST APIs', 'API integration', 'Business logic', 'Cron jobs', 'Automation scripts', 'Production debugging'],
  },
  {
    id: 'languages',
    title: 'Languages',
    description:
      'The foundations I use to move between interfaces, server logic and performance-critical code.',
    items: ['JavaScript', 'TypeScript', 'Rust', 'Python', 'Java'],
  },
  {
    id: 'performance',
    title: 'Performance',
    description:
      'Making heavy, data-intensive workflows feel instant: measure first, then optimise where it counts.',
    items: ['Rust', 'WebAssembly', 'Refactoring', 'Profiling', 'Web architecture'],
  },
  {
    id: 'tools',
    title: 'Tools',
    description: 'The everyday toolkit used to build, debug, ship and refine product work.',
    items: ['Git', 'GitHub', 'VS Code', 'Vite', 'Postman', 'Power BI', 'npm'],
  },
  {
    id: 'testing',
    title: 'Testing',
    description:
      'Confidence checks that keep release quality high and user journeys stable.',
    items: ['Jest', 'Playwright', 'QA mindset'],
  },
];

/** Tech "planets" orbiting the hero avatar. Inner rings = most used. */
export const orbitRings: OrbitRing[] = [
  { radius: 0.24, duration: 26, items: ['React', 'Node.js', 'TypeScript'] },
  { radius: 0.36, duration: 40, reverse: true, items: ['Redux', 'REST APIs', 'Zod', 'Jest'] },
  { radius: 0.48, duration: 60, items: ['Rust', 'WASM', 'Python', 'Playwright', 'Power BI', 'Git'] },
];

/** Self-assessed capability snapshot shown in the Signal Lab chart. */
export const telemetryChannels: TelemetryChannel[] = [
  {
    id: 'product',
    label: 'Product',
    title: 'Product engineering',
    note: 'The product strengths most visible in my delivery work.',
    values: [
      { label: 'UX', value: 92 },
      { label: 'React', value: 96 },
      { label: 'API', value: 88 },
      { label: 'State', value: 84 },
      { label: 'Scale', value: 78 },
    ],
  },
  {
    id: 'systems',
    label: 'Systems',
    title: 'Systems thinking',
    note: 'The engineering foundations behind maintainable business workflows and durable code.',
    values: [
      { label: 'Logic', value: 85 },
      { label: 'Perf', value: 82 },
      { label: 'Refactor', value: 87 },
      { label: 'Ops', value: 74 },
      { label: 'WASM', value: 68 },
    ],
  },
  {
    id: 'delivery',
    label: 'Delivery',
    title: 'Delivery rhythm',
    note: 'The habits that move product work from requirement to release with less friction.',
    values: [
      { label: 'QA', value: 86 },
      { label: 'Fixes', value: 90 },
      { label: 'UX', value: 88 },
      { label: 'Docs', value: 72 },
      { label: 'Ship', value: 84 },
    ],
  },
];
