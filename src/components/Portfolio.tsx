import RobotStage from "@/components/RobotStage";
import HeroSection from "@/components/sections/HeroSection";
import AboutSection from "@/components/sections/AboutSection";
import EducationSection from "@/components/sections/EducationSection";
import ProjectsSection from "@/components/sections/ProjectsSection";
import SkillsSection from "@/components/sections/SkillsSection";
import ContactSection from "@/components/sections/ContactSection";
import { personalInfo } from "@/data/personalInfo";
import { educationItems } from "@/data/education";
import { skills } from "@/data/skills";

export default function Portfolio() {
  return (
    <>
      <a href="#about" className="portfolio-skip-link">Skip to main content</a>
      <main className="portfolio">
        <nav className="portfolio-nav" aria-label="Main navigation">
          <a href="#top" className="portfolio-nav-name">Samuel Baumgartner</a>
          <div>
            <a href="#about">About</a>
            <a href="#projects">Projects</a>
            <a href="#contact">Contact</a>
          </div>
        </nav>
        {/* The robot stays in view while the text beside it scrolls; see RobotStage. */}
        <div className="build" id="top">
          <RobotStage />
          <div className="build-copy">
            <HeroSection personalInfo={personalInfo} />
            <AboutSection personalInfo={personalInfo} />
            <EducationSection educationItems={educationItems} />
            <section className="build-step" data-build-step aria-labelledby="outside-title">
              <h2 id="outside-title">Away from the desk</h2>
              <p className="build-text">{personalInfo.about[2]}</p>
              <a href="#projects" className="portfolio-button">See the projects</a>
            </section>
          </div>
        </div>
        <ProjectsSection />
        <SkillsSection skills={skills} />
        <ContactSection />
      </main>
    </>
  );
}
