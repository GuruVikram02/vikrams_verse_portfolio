import { Gauge, Layers, ShieldCheck, Workflow, FlaskConical } from 'lucide-react';
import type { Highlight, Principle, Profile, Stat } from '../types/portfolio';

export const profile: Profile = {
  name: 'GuruVikram.P',
  firstName: 'GuruVikram',
  initials: 'GV',
  role: 'Software Developer',
  availability: 'Open to product engineering roles',
  email: 'guru.vikram.399@gmail.com',
  phone: '+91 93600 33522',
  github: 'https://github.com/GuruVikram02',
  githubHandle: 'GuruVikram02',
  location: 'Pollachi, Tamil Nadu, India',
};

export const heroLead =
  'Software developer with 3+ years shipping React + TypeScript features for enterprise analytics at Lumel Technologies, including Fabric Planning (built in a Microsoft first-party partnership) and Inforiver, a Power BI visual with Excel-like editing.';

export const heroStats: Stat[] = [
  { value: '3+', label: 'Years shipping product' },
  { value: '34', label: 'Months at Lumel' },
  { value: 'MSFT', label: 'First-party partner product' },
  { value: '#1', label: 'Internal hackathon' },
];

export const aboutParagraphs: string[] = [
  'I’m a software developer with 3+ years of experience building frontend and full-stack product workflows for real business needs. Most of my work lives in data-intensive enterprise UIs: planning grids, scheduling flows and Excel-like editing surfaces where correctness and responsiveness both matter.',
  'I like turning complex requirements into simple, usable experiences. I start from the data model and state shape, build reusable components on top, validate at the boundaries, and measure before optimising. When JavaScript hits a ceiling, I’m comfortable reaching for Rust and WebAssembly.',
];

export const aboutHighlights: Highlight[] = [
  {
    label: 'Strength',
    text: 'Product UI development, reusable components and scalable frontend architecture',
  },
  {
    label: 'Problem solving',
    text: 'API integration, validation, production bug fixing and product iteration',
  },
  {
    label: 'Focus',
    text: 'Clean delivery, maintainability and dependable user experiences',
  },
];

export const terminalScript: { kind: 'cmd' | 'out' | 'ok'; text: string }[] = [
  { kind: 'cmd', text: 'whoami' },
  { kind: 'out', text: 'guruvikram · software developer · 3+ yrs' },
  { kind: 'cmd', text: 'cat stack.txt' },
  { kind: 'out', text: 'react · typescript · redux · node · rust/wasm' },
  { kind: 'cmd', text: 'npm run build:production' },
  { kind: 'ok', text: 'React UIs stable' },
  { kind: 'ok', text: 'API workflows clean' },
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
