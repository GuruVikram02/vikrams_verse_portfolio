# Vikram's Verse

The portfolio of GuruVikram.P: space-themed and game-flavoured. React 19 + TypeScript + Vite, with no UI kit and no game engine.

```bash
npm install
npm run dev       # local dev server
npm run build     # type-check + production build → dist/
npm run lint
```

## Design direction

**Space is the setting, games are the interaction layer.**

- **Space:** a parallax canvas starfield, an orbiting tech-stack system in the hero, and nebula gradients.
- **Game:** a HUD with XP and levels, 9 unlockable achievements, a floating dock nav, and an arcade with two hand-built games.

Dark ("Deep Space") is the default theme; light ("Orbit Day") is one toggle away and is persisted.

## Architecture

```
src/
  app/            sections.ts (page registry), theme provider/context
  data/           ALL content: profile, experience, projects, skills, credentials
  types/          shared domain types
  sections/       one folder per page section (component + CSS Module)
  components/
    layout/       Hud, Dock, Footer
    space/        Starfield (canvas), OrbitSystem (pure CSS)
    charts/       LineChart (dependency-free SVG)
    ui/           Section, Reveal, Tabs (accessible tablist)
  features/
    achievements/ definitions, external store, toasts, HUD panel
  games/
    registry.ts   arcade cartridges (lazy-loaded)
    bug-blaster/  framework-agnostic canvas engine + thin React shell
    tic-tac-toe/  pure logic (minimax) + reducer hook + view
  hooks/          useActiveSection, useTilt, usePrefersReducedMotion, …
  lib/            storage (safe localStorage), format helpers
  styles/         tokens.css (design tokens/themes), base.css (globals)
```

### Key decisions

- **Content is data.** Updating experience or projects never touches JSX: edit `src/data/*`.
- **Single section registry.** `app/sections.ts` drives page order, anchors, the dock and the "visit every section" achievement.
- **Games are decoupled.** Each game emits generic `GameEvent`s. The Arcade section maps those events to achievements, so games know nothing about the portfolio.
- **Bug Blaster engine:**
  - plain TypeScript classes with a fixed-timestep simulation (deterministic at 60 or 144 Hz)
  - DPR-aware canvas
  - input normalised across keyboard, mouse and touch
  - tuning isolated in `config.ts`
  - React gets HUD updates only when values change, not every frame
- **Achievements** use a ~60-line external store read through `useSyncExternalStore`, with no context or state library.
- **Performance:**
  - games are code-split and only load when the Arcade is opened
  - the starfield and game pause when hidden or off-screen
  - animations respect `prefers-reduced-motion`
- **Accessibility:**
  - semantic landmarks and a skip link
  - WAI-ARIA tabs with arrow-key navigation
  - visible focus rings and live regions for game status
- **Theming:** components reference CSS custom properties only; a theme is a block of token overrides in `tokens.css`.

## Extending

| To add…        | Do this                                                                              |
| -------------- | ------------------------------------------------------------------------------------ |
| A section      | Create `sections/Foo/Foo.tsx` taking `SectionProps`, add one entry to `app/sections.ts` |
| A project/role | Add an object to `data/projects.ts` / `data/experience.ts`                           |
| A game         | Default-export a component taking `GameProps`, add it to `games/registry.ts`         |
| An achievement | Add it to `features/achievements/definitions.ts`, call `unlockAchievement(id)`       |
| A theme        | Add a `:root[data-theme='x']` block of token overrides in `styles/tokens.css`         |
