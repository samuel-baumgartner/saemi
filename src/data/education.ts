import { EducationItem } from '@/types';

// Newest first.
export const educationItems: EducationItem[] = [
  {
    id: 'eth',
    title: 'ETH Zürich',
    subtitle: "Bachelor's in Electrical Engineering, since 2023",
    highlight: { value: '5.7', label: 'average grade, top 5% of the cohort' },
    description:
      "I focus on systems and control, embedded engineering, and robotics, and I plan to continue with a Master's in Robotics. Alongside my studies I work on robotics prototypes and hackathon projects that move beyond theory.",
  },
  {
    id: 'military',
    title: 'Swiss Armed Forces',
    subtitle: 'Sergeant, technical function, 2022–2023',
    description:
      "I led a 25-person unit and was responsible for digital systems, which gave me practical exposure to the security-critical side of modern infrastructure. It strengthened my discipline, my leadership under pressure, and my interest in resilient, secure technology.",
  },
  {
    id: 'gymnasium',
    title: 'Gymnasium Oberwil',
    subtitle: 'Matura, mathematics and physics',
    description:
      "These years shaped the way I think about engineering: abstract structures, rigorous problem-solving, and taking complex systems apart logically. It is also where I discovered how much I like building and understanding mechanisms.",
  },
];
