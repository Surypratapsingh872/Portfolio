import { useEffect, useState } from 'react';
import { CustomCursor } from '../components/CustomCursor';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { useLenis } from '../hooks/useLenis';
import { SEED_PORTFOLIO_PAYLOAD } from '../data/seedData';
import { fetchPublicPortfolio } from '../services/portfolioService';
import type { PublicPortfolioPayload } from '../types';
import { HeroSection } from '../public/sections/HeroSection';
import { AboutSection } from '../public/sections/AboutSection';
import { ProjectsSection } from '../public/sections/ProjectsSection';
import { AchievementsSection } from '../public/sections/AchievementsSection';
import { ToolkitSection } from '../public/sections/ToolkitSection';
import { GitHubSection } from '../public/sections/GitHubSection';
import { JourneySection } from '../public/sections/JourneySection';
import { ContactSection } from '../public/sections/ContactSection';

export function HomePage() {
  useLenis();
  const [data, setData] = useState<PublicPortfolioPayload>(SEED_PORTFOLIO_PAYLOAD);

  useEffect(() => {
    let active = true;
    fetchPublicPortfolio().then((payload) => {
      if (active) setData(payload);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="relative min-h-screen bg-[#070304] text-[#f5f2f3]">
      <div className="noise-overlay" aria-hidden="true" />
      <CustomCursor />
      <Navbar />

      <main>
        <HeroSection profile={data.profile} />
        <AboutSection profile={data.profile} />
        <ProjectsSection projects={data.projects} />
        <AchievementsSection
          certifications={data.certifications}
          achievements={data.achievements}
          internships={data.internships}
        />
        <ToolkitSection skills={data.skills} />
        <GitHubSection username={data.profile.github_username} />
        <JourneySection education={data.education} />
        <ContactSection profile={data.profile} />
      </main>

      <Footer profile={data.profile} />
    </div>
  );
}
