import type { CaseStudy } from '../types/portfolio';

export const caseStudies: CaseStudy[] = [
  {
    id: 'fabric-planning',
    title: 'Fabric Planning',
    badge: 'Microsoft partner work',
    accent: 'nebula',
    featured: true,
    summary:
      'An enterprise planning product built in a Microsoft first-party engineering collaboration: spreadsheet-like editing, simulation and pivoting over large business datasets.',
    challenge:
      'Planning workflows mean thousands of editable cells, live recalculation and pivots that still have to feel instant. Correctness and responsiveness both matter, and they pull in opposite directions.',
    approach: [
      'Built core editing features (cell edit, bulk edit, simulation) on a predictable React + Redux state model.',
      'Implemented pivot logic and the measure tree that drive how business metrics are structured and aggregated.',
      'Took part in migrating performance-sensitive logic, using Rust compiled to WebAssembly for heavier computation.',
    ],
    features: ['Simulation', 'Cell edit', 'Bulk edit', 'Pivot logic', 'Measure tree'],
    stack: ['React', 'TypeScript', 'Redux', 'Rust', 'WebAssembly'],
  },
  {
    id: 'scheduler',
    title: 'Scheduler Refactor',
    badge: 'Scheduler platform',
    accent: 'aurora',
    summary:
      'A rebuild of the scheduling product that delivers reports to multiple destinations, including Email and OneDrive, on recurring schedules.',
    challenge:
      'Each delivery destination had grown its own flow, which made new requirements slow to add and easy to break.',
    approach: [
      'Designed reusable React components shared across destinations.',
      'Moved workflow state to Redux for predictable create and edit flows.',
      'Added schema-driven validation (Formik + Zod) for recurring schedule forms.',
      'Collaborated on backend REST API updates for new data operations.',
    ],
    features: ['Redux architecture', 'Form validation', 'API integration', 'Workflow design'],
    stack: ['React', 'Redux', 'Formik', 'Zod', 'REST APIs'],
  },
  {
    id: 'inforiver',
    title: 'Inforiver',
    badge: 'Power BI visual',
    accent: 'plasma',
    summary:
      'A Power BI data-visualization visual with Excel-like capabilities, used for reporting and planning inside Power BI.',
    challenge:
      'An Excel-like experience inside a host platform has to match user expectations of spreadsheets while respecting the host’s constraints.',
    approach: [
      'Implemented product features and resolved bugs across the frontend stack.',
      'Focused on usability and stability improvements for daily business users.',
    ],
    features: ['Feature delivery', 'Bug fixing', 'Usability', 'Stability'],
    stack: ['React', 'TypeScript', 'Power BI'],
  },
  {
    id: 'plugin-automation',
    title: 'Plugin Version Automation',
    badge: 'Internal tooling',
    accent: 'solar',
    summary:
      'An internal utility that automates plugin version updates after every release cycle.',
    challenge:
      'Manual version bumps after each release were repetitive and error-prone for the CoE team.',
    approach: [
      'Scripted the update flow end-to-end so a release no longer needs manual edits.',
      'Reduced repetitive release work and improved operational accuracy.',
    ],
    features: ['Automation flow', 'Release management', 'Operational efficiency'],
    stack: ['Node.js', 'Scripting', 'CI/Release'],
  },
];
