import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { projectSummaries, type ProjectId } from '@/data/projectSummaries';

/** Large project card with an image on the page background. */
export function FeatureCard({ id, kind, children }: { id: ProjectId; kind: string; children: ReactNode }) {
  const project = projectSummaries[id];
  return (
    <article className="feature-card" data-project-id={id}>
      <Link href={`/projects/${id}`} prefetch={false}>
        <div className="feature-media">{children}</div>
        <div className="feature-copy">
          <h3>{project.shortTitle}</h3>
          <p className="feature-kind">{kind}</p>
          <p>{project.description}</p>
          <span className="feature-link">Read the case study <ArrowRight size={16} aria-hidden="true" /></span>
        </div>
      </Link>
    </article>
  );
}

/** Compact row for smaller projects. */
export function ProjectRow({ id, kind, award }: { id: ProjectId; kind: string; award?: string }) {
  const project = projectSummaries[id];
  return (
    <article className="project-row" data-project-id={id}>
      <Link href={`/projects/${id}`} prefetch={false}>
        <div className="row-media"><Image src={project.backgroundImage} alt="" fill sizes="(max-width: 820px) 100vw, 300px" /></div>
        <div className="row-copy">
          <h3>{project.shortTitle}</h3>
          <p className="feature-kind">{kind}</p>
          <p>{project.description}</p>
        </div>
        <div className="row-end">{award && <span className="row-award">{award}</span>}<ArrowRight size={20} aria-hidden="true" /></div>
      </Link>
    </article>
  );
}
