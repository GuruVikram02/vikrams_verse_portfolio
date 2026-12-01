import { MotionConfig } from 'motion/react';
import { ThemeProvider } from './app/theme';
import { DOCK_ITEMS, SECTIONS, SECTION_IDS } from './app/sections';
import { useActiveSection } from './hooks/useActiveSection';
import { useInitialHashScroll } from './hooks/useInitialHashScroll';
import { useExplorationTracking } from './features/achievements/useExplorationTracking';
import { AchievementToasts } from './features/achievements/AchievementToasts';
import { Starfield } from './components/space/Starfield';
import { Hud } from './components/layout/Hud';
import { Dock } from './components/layout/Dock';
import { Footer } from './components/layout/Footer';

export default function App() {
  const activeId = useActiveSection(SECTION_IDS);
  useExplorationTracking(activeId, SECTION_IDS);
  useInitialHashScroll();

  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        <a className="skip-link" href="#about">
          Skip to content
        </a>
        <Starfield />
        <Hud />
        <main>
          {SECTIONS.map(({ id, Component }) => (
            <Component key={id} id={id} />
          ))}
        </main>
        <Footer />
        <Dock items={DOCK_ITEMS} activeId={activeId} />
        <AchievementToasts />
      </MotionConfig>
    </ThemeProvider>
  );
}
