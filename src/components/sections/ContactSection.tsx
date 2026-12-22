import { ArrowUpRight, Mail } from 'lucide-react';

export default function ContactSection() {
  return (
    <section id="contact" className="contact" aria-labelledby="contact-title">
      <div className="portfolio-container contact-grid">
        <div>
          <h2 id="contact-title">Say hello.</h2>
          <p className="build-text">Working on something in robotics, control, or embedded systems? I’d like to hear about it.</p>
          <div className="build-actions">
            <a href="mailto:sbaumgartn@ethz.ch" className="portfolio-button portfolio-button-primary"><Mail size={17} aria-hidden="true" /> sbaumgartn@ethz.ch</a>
            <a href="https://www.linkedin.com/in/samuel-baumgartner-441a1a24b/" target="_blank" rel="noopener noreferrer" className="portfolio-button">LinkedIn <ArrowUpRight size={16} aria-hidden="true" /></a>
            <a href="https://github.com/samuel-baumgartner" target="_blank" rel="noopener noreferrer" className="portfolio-button">GitHub <ArrowUpRight size={16} aria-hidden="true" /></a>
          </div>
        </div>
        <picture>
          <source media="(prefers-color-scheme: dark)" srcSet="/robot/wave-dark.webp" />
          <img src="/robot/wave.webp" alt="The spherical robot waving with one arm" width={720} height={720} loading="lazy" />
        </picture>
      </div>
      {/* Laid out like the title block of a technical drawing. */}
      <footer className="portfolio-container title-block">
        <p><span>Name</span>Samuel Baumgartner</p>
        <p><span>Part</span>Spherical robot, version 2</p>
        <p><span>Size</span>Ø 220 mm</p>
        <p><span>Drawn with</span>SolidCraft, Blender</p>
        <a href="#top">Back to top</a>
      </footer>
    </section>
  );
}
