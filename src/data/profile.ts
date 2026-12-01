import { FlaskConical, Gauge, Layers, Network, ShieldCheck, Workflow } from 'lucide-react';
import type { Highlight, Principle, Profile, Stat } from '../types/portfolio';

export const profile: Profile = {
  name: 'GuruVikram.P',
  firstName: 'GuruVikram',
  initials: 'GV',
  role: 'Full Stack Developer',
  availability: 'Open to full stack developer roles',
  email: 'guru.vikram.399@gmail.com',
  phone: '+91 93600 33522',
  github: 'https://github.com/GuruVikram02',
  githubHandle: 'GuruVikram02',
  location: 'Pollachi, Tamil Nadu, India',
};

export const heroLead =
  'Full stack developer with 3+ years shipping features end to end, from React + TypeScript interfaces to the Node.js and REST APIs behind them. At Lumel Technologies I’ve built for enterprise analytics products, including Fabric Planning (a Microsoft first-party partnership) and Inforiver, a Power BI visual.';

export const heroStats: Stat[] = [
  { value: '3+', label: 'Years full stack' },
  { value: '34', label: 'Months at Lumel' },
  { value: 'MSFT', label: 'First-party partner product' },
  { value: '#1', label: 'Internal hackathon' },
];

export const aboutParagraphs: string[] = [
  'I’m a full stack developer with 3+ years of experience taking product features from requirement to release. I work across the whole flow: React and TypeScript interfaces, Redux state, the Node.js and REST APIs that feed them, scheduled jobs and the automation around releases.',
  'Most of my work lives in data-intensive enterprise products: planning grids, scheduling and delivery workflows, and Excel-like editing where correctness and responsiveness both matter. I start from the data model and API contract, build reusable pieces on top, validate at every boundary, and measure before optimising, reaching for Rust and WebAssembly when JavaScript hits a ceiling.',
];

export const aboutHighlights: Highlight[] = [
  {
    label: 'Frontend',
    text: 'React, TypeScript and Redux: reusable components and scalable UI architecture',
  },
  {
    label: 'Backend',
    text: 'Node.js, REST APIs, scheduled jobs, validation and production debugging',
  },
  {
    label: 'Focus',
    text: 'End-to-end ownership: clean delivery, maintainability and dependable experiences',
  },
];

export const terminalScript: { kind: 'cmd' | 'out' | 'ok'; text: string }[] = [
  { kind: 'cmd', text: 'whoami' },
  { kind: 'out', text: 'guruvikram · full stack developer · 3+ yrs' },
  { kind: 'cmd', text: 'cat stack.txt' },
  { kind: 'out', text: 'client: react · typescript · redux' },
  { kind: 'out', text: 'server: node.js · rest apis · cron jobs' },
  { kind: 'out', text: 'perf:   rust → webassembly' },
  { kind: 'cmd', text: 'npm run build:production' },
  { kind: 'ok', text: 'React UIs stable' },
  { kind: 'ok', text: 'APIs integrated & validated' },
  { kind: 'ok', text: 'product bugs resolved' },
  { kind: 'ok', text: 'performance-aware delivery' },
];

export const principles: Principle[] = [
  {
    icon: Layers,
    title: 'Composable components',
    description:
      'Small, typed components with clear prop contracts. The Scheduler rebuild shared one component set across every delivery destination instead of forking flows.',
  },
  {
    icon: Workflow,
    title: 'Predictable state',
    description:
      'Redux with a deliberate state shape, derived selectors and side effects kept at the edges, so complex workflows stay debuggable.',
  },
  {
    icon: Network,
    title: 'API contracts that fit the UI',
    description:
      'Design the data flow end to end. On the Scheduler I worked on the backend API changes alongside the UI, so the contract matched how users actually work.',
  },
  {
    icon: ShieldCheck,
    title: 'Validate at the boundary',
    description:
      'Schema-first forms with Formik and Zod, so invalid input is caught in the UI with helpful errors before it ever reaches an API.',
  },
  {
    icon: Gauge,
    title: 'Measure, then optimise',
    description:
      'Profile first. For performance-sensitive logic, move heavy computation into Rust compiled to WebAssembly instead of micro-tuning JavaScript.',
  },
  {
    icon: FlaskConical,
    title: 'Ship with a safety net',
    description:
      'Jest for logic and Playwright for critical journeys, plus a QA mindset when reproducing and fixing production bugs.',
  },
];
