import { Activity, Award, Briefcase, FolderGit2, Gamepad2, GraduationCap, Layers, Mail, Rocket, Satellite, User } from 'lucide-react';
import type { SectionConfig } from '../types/portfolio';
import { Hero } from '../sections/Hero/Hero';
import { About } from '../sections/About/About';
import { Experience } from '../sections/Experience/Experience';
import { Work } from '../sections/Work/Work';
import { Projects } from '../sections/Projects/Projects';
import { Skills } from '../sections/Skills/Skills';
import { SignalLab } from '../sections/SignalLab/SignalLab';
import { Education } from '../sections/Education/Education';
import { Recognition } from '../sections/Recognition/Recognition';
import { Arcade } from '../sections/Arcade/Arcade';
import { Contact } from '../sections/Contact/Contact';

/**
 * Single source of truth for page structure. Order here = order on the page.
 * Adding a section: build a component that takes SectionProps, add one entry.
 * The dock, anchors and "Cartographer" achievement pick it up automatically.
 * Keep inDock to ~8 items so the dock fits a 360px-wide phone.
 */
export const SECTIONS: SectionConfig[] = [
  { id: 'home', label: 'Home', icon: Rocket, inDock: true, Component: Hero },
  { id: 'about', label: 'About', icon: User, inDock: true, Component: About },
  { id: 'experience', label: 'Experience', icon: Briefcase, inDock: true, Component: Experience },
  { id: 'work', label: 'Work', icon: Satellite, inDock: true, Component: Work },
  { id: 'projects', label: 'Projects', icon: FolderGit2, inDock: true, Component: Projects },
  { id: 'skills', label: 'Skills', icon: Layers, inDock: true, Component: Skills },
  { id: 'signal-lab', label: 'Signal lab', icon: Activity, inDock: false, Component: SignalLab },
  { id: 'education', label: 'Education', icon: GraduationCap, inDock: false, Component: Education },
  { id: 'recognition', label: 'Recognition', icon: Award, inDock: false, Component: Recognition },
  { id: 'arcade', label: 'Arcade', icon: Gamepad2, inDock: true, Component: Arcade },
  { id: 'contact', label: 'Contact', icon: Mail, inDock: true, Component: Contact },
];

export const SECTION_IDS = SECTIONS.map((s) => s.id);
export const DOCK_ITEMS = SECTIONS.filter((s) => s.inDock);
