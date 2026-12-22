import type { ProjectId } from '@/data/projectSummaries';

export interface Skill {
  id: string;
  category: string;
  tools: string;
  description: string;
  /** Project that shows this skill in use. */
  project?: ProjectId;
}

export const skills: Skill[] = [
  {
    id: "embedded",
    project: "remote-ball",
    category: "Embedded & Hardware Systems",
    tools: "ESP32, ESP8266, Arduino, Raspberry Pi",
    description: "Microcontroller programming, sensor integration, motor control, and wireless communication for embedded robotics applications.",
  },
  {
    id: "programming",
    project: "ball-on-plate",
    category: "Programming & Software Engineering",
    tools: "C++, Python, TypeScript",
    description: "Efficient algorithm implementation, real-time software architecture, and development of robotics and control systems.",
  },
  {
    id: "web",
    project: "flora-ai",
    category: "Full-Stack Prototyping",
    tools: "Next.js, React, FastAPI",
    description: "Web apps from backend API to interface, often built within a hackathon weekend.",
  },
  {
    id: "ml-ai",
    project: "flora-ai",
    category: "Machine Learning & AI",
    tools: "PyTorch, TensorFlow, OpenCV, LLM agents",
    description: "Deep learning model development, computer vision pipelines, and AI agents that act through tools.",
  },
  {
    id: "scientific",
    category: "Scientific Computing & Tools",
    tools: "NumPy, SciPy, Matplotlib",
    description: "Numerical analysis, optimisation routines, and visualisation of scientific data.",
  },
  {
    id: "3d-modeling",
    project: "remote-ball",
    category: "CAD & 3D Printing",
    tools: "SolidCraft, Blender, PrusaSlicer",
    description: "Parametric mechanical design and assemblies in SolidCraft, renders and animation in Blender, and parts designed for 3D printing.",
  },
  {
    id: "control",
    project: "ball-on-plate",
    category: "Control & Robotics",
    tools: "PID control, motion planning (RRT*)",
    description: "Design and implementation of control algorithms and sampling-based path planning in Python.",
  },
  {
    id: "systems",
    project: "overleaf-selfhosted",
    category: "Systems, Linux & Tooling",
    tools: "Git, Linux, Docker, Docker Compose",
    description: "Version control, system administration, shell scripting, and containerisation for engineering workflows. Deployment and maintenance of self-hosted services, including Overleaf and automated TrueNAS backup infrastructure.",
  },
  {
    id: "documentation",
    category: "Technical Documentation",
    tools: "LaTeX",
    description: "Preparation of technical reports, academic documents, and structured engineering documentation.",
  },
];
