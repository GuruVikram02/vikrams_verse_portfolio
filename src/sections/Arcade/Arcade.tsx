import { Suspense, useCallback, useState } from 'react';
import { Gamepad2 } from 'lucide-react';
import { GAMES } from '../../games/registry';
import type { GameEvent } from '../../games/types';
import { unlockAchievement } from '../../features/achievements/store';
import { Reveal } from '../../components/ui/Reveal';
import { Section } from '../../components/ui/Section';
import type { SectionProps } from '../../types/portfolio';
import { REWARDS } from './rewards';
import styles from './Arcade.module.css';

export function Arcade({ id }: SectionProps) {
  const [gameId, setGameId] = useState(GAMES[0].id);
  const game = GAMES.find((g) => g.id === gameId) ?? GAMES[0];

  const handleEvent = useCallback(
    (event: GameEvent) => {
      const achievement = REWARDS[game.id]?.(event);
      if (achievement) unlockAchievement(achievement);
    },
    [game.id],
  );

  return (
    <Section
      id={id}
      eyebrow="Reward · Arcade"
      title={
        <>
          Oh, you made it this far. <span className="gradient-text">Here’s a reward.</span>
        </>
      }
      description="Three small games, all hand-built with no game libraries. Insert a cartridge."
    >
      <Reveal className={styles.layout}>
        <div className={styles.cartridges} role="tablist" aria-label="Choose a game">
          {GAMES.map(({ id: gid, title, tagline, icon: Icon }) => (
            <button
              key={gid}
              type="button"
              role="tab"
              id={`${id}-tab-${gid}`}
              aria-selected={gid === gameId}
              aria-controls={`${id}-screen`}
              className={styles.cartridge}
              onClick={() => setGameId(gid)}
            >
              <span className={styles.cartIcon}>
                <Icon size={20} aria-hidden="true" />
              </span>
              <span>
                <strong>{title}</strong>
                <span className={styles.tagline}>{tagline}</span>
              </span>
            </button>
          ))}
        </div>

        <div
          id={`${id}-screen`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-${game.id}`}
          className={styles.cabinet}
        >
          <div className={`${styles.screenGlass} theme-dark`}>
            <Suspense
              fallback={
                <div className={styles.loading}>
                  <Gamepad2 size={22} aria-hidden="true" /> Loading cartridge…
                </div>
              }
            >
              <game.Component key={game.id} onEvent={handleEvent} />
            </Suspense>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
