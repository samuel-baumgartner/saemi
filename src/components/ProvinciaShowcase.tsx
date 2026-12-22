'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { projects } from '@/data/projects';

const project = projects.find(item => item.id === 'provincia')!;

export default function ProvinciaShowcase() {
  const [active, setActive] = useState(0);
  const shot = project.carouselItems[active];

  return (
    <article className="provincia" aria-labelledby="provincia-title" data-project-id={project.id}>
      <div className="provincia-shot">
        <Image key={shot.src} src={shot.src!} alt={shot.caption!} fill sizes="100vw" />
      </div>
      <div className="portfolio-container provincia-panel">
        <div className="provincia-copy">
          <h3 id="provincia-title">Provincia</h3>
          <p>A Roman colony builder I’m developing in Godot, built around water. Raise aqueducts, grow the town, and lead your colonists into battle.</p>
          <div className="provincia-actions">
            <Link href={`/projects/${project.id}`} prefetch={false} className="portfolio-button portfolio-button-light">Explore the project <ArrowRight size={16} aria-hidden="true" /></Link>
            <a href="https://cybersaemi.itch.io/provincia" target="_blank" rel="noopener noreferrer" className="portfolio-button portfolio-button-outline">Play it free <ArrowUpRight size={16} aria-hidden="true" /></a>
          </div>
        </div>
        <div className="provincia-picker">
          <p aria-live="polite">{shot.caption}</p>
          <div aria-label="Provincia screenshots" role="group">
            {project.carouselItems.map((item, index) => (
              <button key={item.src} type="button" onClick={() => setActive(index)} aria-label={`Show ${item.caption}`} aria-pressed={active === index}>
                <Image src={item.src!} alt="" width={160} height={90} sizes="110px" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
