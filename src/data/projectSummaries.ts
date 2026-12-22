import type { Project } from '@/types';

// Shared by the interactive portfolio, server-rendered pages, and SEO routes.
export const projectSummaries = {
  'provincia': {
    id: 'provincia',
    title: 'Provincia: Colony & Combat',
    shortTitle: 'Provincia',
    description: 'A Roman colony builder made with Godot 4: aqueducts, sewers, production chains, and battles for five territories. Free to play on Windows, macOS, and Linux.',
    backgroundImage: '/provincia/colony-aqueduct.webp',
  },
  'remote-ball': {
    id: 'remote-ball',
    title: 'Remote Controlled Ball',
    shortTitle: 'Remote Controlled Ball',
    description: 'A spherical robot that rolls and steers from the inside, controlled from a smartphone. The second version adds two arms mounted on its axle.',
    backgroundImage: '/robot/card.webp',
  },
  'ball-on-plate': {
    id: 'ball-on-plate',
    title: 'Ball on a Plate',
    shortTitle: 'Ball on a Plate',
    description: 'An ETH Zürich control systems project using RRT, RRT*, and RRT*-Smart motion planning to steer a ball on a tilting plate, with interactive CAD and simulation.',
    backgroundImage: '/models/ball-on-plate/card-transparent.png',
  },
  'flora-ai': {
    id: 'flora-ai',
    title: 'Flora AI – StartHack 2026',
    shortTitle: 'Flora AI · START Hack',
    description: 'An AI agent that runs a simulated greenhouse on Mars, with a live dashboard and a physical sensor rig. Built in 36 hours at StartHack 2026, second place out of 26 teams.',
    backgroundImage: '/flora/zone-map.webp',
  },
  'zurich-hack': {
    id: 'zurich-hack',
    title: 'Swiss AI hack 2025 – "Guidely: AI Desktop Guidance Assistant"',
    shortTitle: 'Guidely · Swiss AI hack',
    description: 'Guidely, built for Swiss AI hack 2025, helps people complete desktop tasks with AI-generated, interactive step-by-step tutorials. Second place out of 40 teams.',
    backgroundImage: '/Zuerich Hack/1.png',
  },
  'nasa-hack': {
    id: 'nasa-hack',
    title: 'NASA Space Apps Challenge 2025 – "Data Pathways to Healthy Cities" | UrbanLens',
    shortTitle: 'UrbanLens · NASA Space Apps',
    description: 'UrbanLens maps environmental datasets across Zurich to support healthier cities. Built for NASA Space Apps Challenge 2025 in Lucerne, earning third place.',
    backgroundImage: '/Nasa Hack/1.png',
  },
  'start-hack': {
    id: 'start-hack',
    title: 'StartHack 2024 | Progress Pact',
    shortTitle: 'Progress Pact · START Hack',
    description: 'A web app to improve workplace well-being through AI coaching, gamified goal tracking, and social engagement.',
    backgroundImage: "/Start Hack/1.png",
  },
  'overleaf-selfhosted': {
    id: 'overleaf-selfhosted',
    title: 'Self-Hosted Overleaf with Automated TrueNAS Backups',
    shortTitle: 'Self-Hosted Overleaf',
    description: 'A self-hosted Overleaf deployment for internal ETH use, with Docker Compose, an nginx HTTPS reverse proxy, automated setup scripts, and TrueNAS backups.',
    backgroundImage: '/overleaf/image.png',
  },
} as const satisfies Record<string, Pick<Project, 'id' | 'title' | 'shortTitle' | 'description' | 'backgroundImage'>>;

export type ProjectId = keyof typeof projectSummaries;

export function getProjectSummary(id: string) {
  return Object.values(projectSummaries).find(project => project.id === id);
}
