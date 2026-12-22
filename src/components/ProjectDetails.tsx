'use client';

import ProjectGallery from '@/components/ProjectGallery';
import { projects } from '@/data/projects';
import type { ProjectId } from '@/data/projectSummaries';

export default function ProjectDetails({ projectId }: { projectId: ProjectId }) {
  const project = projects.find(item => item.id === projectId);
  if (!project) return null;

  return (
    <>
      <ul className="project-tags" aria-label="Project topics">
        {project.tags.map(tag => <li key={tag.label}>{tag.label}</li>)}
      </ul>
      <ProjectGallery project={project} />
      <div className="project-prose">{project.content}</div>
    </>
  );
}
