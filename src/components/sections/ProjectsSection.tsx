import Image from 'next/image';
import { FeatureCard, ProjectRow } from '@/components/ProjectCard';
import ProvinciaShowcase from '@/components/ProvinciaShowcase';
import TurntableImage from '@/components/TurntableImage';

export default function ProjectsSection() {
  return (
    <section id="projects" aria-labelledby="projects-title">
      <div className="portfolio-container projects-head">
        <h2 id="projects-title">Projects</h2>
      </div>
      <div className="portfolio-container feature-grid">
        <FeatureCard id="ball-on-plate" kind="ETH project">
          <Image src="/models/ball-on-plate/card-transparent.png" alt="CAD render of the ball-on-a-plate machine" width={900} height={700} sizes="(max-width: 820px) 90vw, 480px" className="plate-image" />
        </FeatureCard>
        <FeatureCard id="remote-ball" kind="Personal project, in development">
          <TurntableImage alt="The spherical robot with its two white arms" />
        </FeatureCard>
      </div>
      <ProvinciaShowcase />
      <div className="portfolio-container project-rows">
        <ProjectRow id="flora-ai" kind="START Hack 2026, 36 hours" award="2nd of 26 teams" />
        <ProjectRow id="zurich-hack" kind="Swiss AI hack 2025, team of 3" award="2nd of 40 teams" />
        <ProjectRow id="nasa-hack" kind="NASA Space Apps Challenge 2025, team of 5" award="3rd place" />
        <article className="project-row project-row-plain">
          <div className="row-copy">
            <h3>ID Scan · Young Talents Hackathon</h3>
            <p className="feature-kind">October 2024</p>
            <p>An app for Zurich Airport that reads identity documents and fills in the details automatically.</p>
          </div>
          <div className="row-end"><span className="row-award">1st place</span></div>
        </article>
        <ProjectRow id="start-hack" kind="START Hack 2024, team of 4" />
        <ProjectRow id="overleaf-selfhosted" kind="Infrastructure for internal ETH use" />
      </div>
    </section>
  );
}
