import { Award, Trophy } from 'lucide-react';
import type { Credential, Education } from '../types/portfolio';

export const education: Education = {
  degree: 'Bachelor of Engineering',
  field: 'Computer and Communication Engineering',
  institution: 'Sri Eshwar College of Engineering',
  location: 'Coimbatore',
  period: '2019 – 2023',
  grade: 'CGPA 8.7',
};

export const credentials: Credential[] = [
  {
    icon: Trophy,
    kicker: 'Hackathon',
    title: 'Lumel Internal Hackathon Winner',
    description:
      'Won the internal hackathon by building an AI-assisted enhancement for planning workflows.',
  },
  {
    icon: Award,
    kicker: 'Certification',
    title: 'Oracle Certified Java SE 8',
    description:
      'Validated strong fundamentals in Java programming and software development principles.',
  },
];
