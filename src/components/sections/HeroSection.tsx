import { Download } from 'lucide-react';
import { PersonalInfo } from '@/types';

export default function HeroSection({ personalInfo }: { personalInfo: PersonalInfo }) {
  return (
    <header className="build-step build-hero" data-build-step>
      <h1><span>Samuel</span> <span>Baumgartner</span></h1>
      <p className="build-lead">{personalInfo.interests}</p>
      <p className="build-meta">Electrical engineering student at ETH Zürich</p>
      <div className="build-actions">
        <a href="#projects" className="portfolio-button portfolio-button-primary">See the projects</a>
        <a href="/CV/Samuel_Baumgartner.pdf" download="Samuel_Baumgartner_CV.pdf" className="portfolio-button">Download CV <Download size={16} aria-hidden="true" /></a>
      </div>
    </header>
  );
}
