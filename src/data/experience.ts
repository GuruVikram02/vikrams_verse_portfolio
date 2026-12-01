import type { Role } from '../types/portfolio';

/** Ordered most-recent first. Durations are in months, so totals can be computed. */
export const roles: Role[] = [
  {
    id: 'lumel-apd',
    company: 'Lumel Technologies',
    title: 'Associate Product Developer',
    durationMonths: 26,
    location: 'Chennai',
    type: 'Full-time',
    missions: [
      {
        name: 'Fabric Planning',
        context: 'Microsoft first-party partnership',
        points: [
          'Delivered core features of a large-scale, data-intensive planning product: simulation, cell edit, bulk edit, pivot logic and the measure tree.',
          'Worked across architecture and delivery, including migration of the frontend and performance-sensitive business logic.',
          'Used Rust and WebAssembly to handle heavier calculation logic without slowing down the interface.',
        ],
        stack: ['React', 'TypeScript', 'Redux', 'Rust', 'WebAssembly'],
      },
      {
        name: 'Scheduler Refactor',
        context: 'Email & OneDrive delivery',
        points: [
          'Led part of the rebuild of the Scheduler product for multiple delivery destinations, including Email and OneDrive.',
          'Designed reusable React components and a Redux-based state model shared across destinations.',
          'Built validation-ready forms and scheduling interfaces that simplified creating and editing recurring workflows.',
          'Collaborated on backend API updates to support evolving product requirements and data operations.',
        ],
        stack: ['React', 'Redux', 'Formik', 'Zod', 'REST APIs', 'Node.js'],
      },
    ],
  },
  {
    id: 'lumel-pdt',
    company: 'Lumel Technologies',
    title: 'Product Developer Trainee',
    durationMonths: 8,
    location: 'Chennai',
    type: 'Traineeship',
    missions: [
      {
        name: 'Inforiver',
        context: 'Power BI visual',
        points: [
          'Contributed to Inforiver, a Power BI data-visualization visual with Excel-like capabilities.',
          'Implemented features and bug fixes that improved usability, functionality and stability.',
        ],
        stack: ['React', 'TypeScript', 'Power BI'],
      },
      {
        name: 'Plugin Version Automation',
        context: 'Internal tooling',
        points: [
          'Built an internal automation utility to update plugin versions after each release.',
          'Removed repetitive manual release steps and improved accuracy for the CoE team.',
        ],
        stack: ['Node.js', 'Automation', 'Release tooling'],
      },
    ],
  },
  {
    id: 'virtusa',
    company: 'Virtusa',
    title: 'Full Stack Developer Trainee',
    durationMonths: 6,
    location: 'Remote',
    type: 'Internship',
    missions: [
      {
        name: 'Full-stack internship',
        points: [
          'Worked in a full-stack role during a college internship, learning modern web application practices and collaborating on end-to-end product features.',
        ],
        stack: ['JavaScript', 'Java', 'REST APIs'],
      },
    ],
  },
];
