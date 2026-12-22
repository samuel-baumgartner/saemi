import { EducationItem } from '@/types';

export default function EducationSection({ educationItems }: { educationItems: EducationItem[] }) {
  return (
    <section id="education" aria-labelledby="education-title">
      {educationItems.map((item, index) => (
        <div key={item.id} className="build-step" data-build-step>
          {index === 0 && <h2 id="education-title">Education &amp; service</h2>}
          <h3>{item.title}</h3>
          <p className="build-meta">{item.subtitle}</p>
          {item.highlight && <p className="build-highlight"><strong>{item.highlight.value}</strong> {item.highlight.label}</p>}
          <p className="build-text">{item.description}</p>
        </div>
      ))}
    </section>
  );
}
