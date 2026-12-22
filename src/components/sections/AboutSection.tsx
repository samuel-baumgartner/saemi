import Image from 'next/image';
import { PersonalInfo } from '@/types';

export default function AboutSection({ personalInfo }: { personalInfo: PersonalInfo }) {
  return (
    <section id="about" className="build-step" data-build-step aria-labelledby="about-title">
      <div className="about-head">
        <Image src="/Portrait.png" alt={`Portrait of ${personalInfo.name}`} width={260} height={300} sizes="104px" className="about-portrait" />
        <h2 id="about-title">About me</h2>
      </div>
      {personalInfo.about.slice(0, 2).map(paragraph => <p key={paragraph} className="build-text">{paragraph}</p>)}
    </section>
  );
}
