import type { ComponentType } from 'react';
import type { LucideIcon } from 'lucide-react';

/** Accent tokens map 1:1 to CSS custom properties (see styles/tokens.css). */
export type Accent = 'nebula' | 'aurora' | 'plasma' | 'solar';

export interface Profile {
  name: string;
  firstName: string;
  initials: string;
  role: string;
  availability: string;
  email: string;
  phone: string;
  github: string;
  githubHandle: string;
  location: string;
}

export interface Stat {
  value: string;
  label: string;
}

export interface Highlight {
  label: string;
  text: string;
}

export interface Principle {
  icon: LucideIcon;
  title: string;
  description: string;
}

export interface Mission {
  name: string;
  context?: string;
  points: string[];
  stack: string[];
}

export interface Role {
  id: string;
  company: string;
  title: string;
  durationMonths: number;
  location: string;
  type: 'Full-time' | 'Traineeship' | 'Internship';
  missions: Mission[];
}

/** A professional project told as a case study (Work section). */
export interface CaseStudy {
  id: string;
  title: string;
  badge: string;
  accent: Accent;
  featured?: boolean;
  summary: string;
  challenge: string;
  approach: string[];
  features: string[];
  stack: string[];
}

export interface SkillCategory {
  id: string;
  title: string;
  description: string;
  items: string[];
}

export interface OrbitRing {
  /** Ring radius as a fraction of the orbit container size (0–0.5). */
  radius: number;
  /** Seconds per revolution. */
  duration: number;
  reverse?: boolean;
  items: string[];
}

export interface TelemetryPoint {
  label: string;
  value: number;
}

export interface TelemetryChannel {
  id: string;
  label: string;
  title: string;
  note: string;
  values: TelemetryPoint[];
}

export interface Credential {
  icon: LucideIcon;
  kicker: string;
  title: string;
  description: string;
}

export interface Education {
  degree: string;
  field: string;
  institution: string;
  location: string;
  period: string;
  grade: string;
}

/** Every page section receives its anchor id from the section registry. */
export interface SectionProps {
  id: string;
}

export interface SectionConfig {
  id: string;
  label: string;
  icon: LucideIcon;
  /** Whether this section gets a button in the floating dock. */
  inDock: boolean;
  Component: ComponentType<SectionProps>;
}
