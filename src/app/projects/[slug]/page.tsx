import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ProjectDetails from '@/components/ProjectDetails';
import StructuredData from '@/components/StructuredData';
import { getProjectSummary, projectSummaries } from '@/data/projectSummaries';
import { absoluteUrl, pageMetadata, site } from '@/lib/seo';
import { publicViewport } from '@/lib/viewport';

type ProjectPageProps = { params: Promise<{ slug: string }> };

export const viewport = publicViewport;

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.values(projectSummaries).map(project => ({ slug: project.id }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const project = getProjectSummary((await params).slug);
  if (!project) notFound();

  return pageMetadata({
    title: project.shortTitle,
    description: project.description,
    path: `/projects/${project.id}`,
    projectId: project.id,
  });
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const project = getProjectSummary((await params).slug);
  if (!project) notFound();
  const url = absoluteUrl(`/projects/${project.id}`);

  return (
    <main className="portfolio project-page">
      <a href="#project-content" className="portfolio-skip-link">Skip to project details</a>
      <article className="portfolio-container">
        <nav aria-label="Breadcrumb" className="project-crumbs">
          <ol>
            <li><Link href="/">{site.name}</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link href="/#projects">Projects</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page">{project.shortTitle}</li>
          </ol>
        </nav>
        <header className="project-head">
          <h1>{project.title}</h1>
          <p>{project.description}</p>
        </header>
        <div id="project-content" className="scroll-mt-6">
          <ProjectDetails projectId={project.id} />
        </div>
        <aside aria-labelledby="more-projects-title" className="project-more">
          <h2 id="more-projects-title">More projects</h2>
          <ul>
            {Object.values(projectSummaries).filter(item => item.id !== project.id).map(item => (
              <li key={item.id}><Link href={`/projects/${item.id}`} prefetch={false}>{item.shortTitle}</Link></li>
            ))}
          </ul>
          <Link href="/#contact" className="portfolio-button">Contact Samuel</Link>
        </aside>
      </article>
      <StructuredData data={{
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebPage',
            '@id': `${url}#webpage`,
            url,
            name: project.title,
            description: project.description,
            inLanguage: 'en',
            isPartOf: { '@id': absoluteUrl('/#website') },
            mainEntity: { '@id': `${url}#project` },
            breadcrumb: { '@id': `${url}#breadcrumb` },
          },
          {
            '@type': 'CreativeWork',
            '@id': `${url}#project`,
            url,
            name: project.title,
            description: project.description,
            image: absoluteUrl(project.backgroundImage),
            author: { '@type': 'Person', '@id': absoluteUrl('/#person'), name: site.name, url: absoluteUrl('/') },
          },
          {
            '@type': 'BreadcrumbList',
            '@id': `${url}#breadcrumb`,
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: site.name, item: absoluteUrl('/') },
              { '@type': 'ListItem', position: 2, name: project.shortTitle, item: url },
            ],
          },
        ],
      }} />
    </main>
  );
}
