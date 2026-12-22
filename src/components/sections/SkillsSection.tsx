import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { projectSummaries } from '@/data/projectSummaries';
import type { Skill } from '@/data/skills';

export default function SkillsSection({ skills }: { skills: Skill[] }) {
  return (
    <section id="skills" className="portfolio-section" aria-labelledby="skills-title">
      <div className="portfolio-container">
        <h2 id="skills-title">Skills &amp; tools</h2>
        <ul className="skill-list">
          {skills.map(skill => (
            <li key={skill.id}>
              <h3>{skill.category}</h3>
              <div>
                <p className="skill-tools">{skill.tools}</p>
                <p className="skill-text">{skill.description}</p>
              </div>
              {skill.project && <Link href={`/projects/${skill.project}`} prefetch={false}>{projectSummaries[skill.project].shortTitle} <ArrowRight size={15} aria-hidden="true" /></Link>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
