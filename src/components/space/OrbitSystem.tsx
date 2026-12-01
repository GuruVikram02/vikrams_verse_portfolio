import { useRef, type CSSProperties } from 'react';
import { orbitRings } from '../../data/skills';
import { profile } from '../../data/profile';
import { useTilt } from '../../hooks/useTilt';
import styles from './OrbitSystem.module.css';

type OrbitVars = CSSProperties & Record<`--${string}`, string | number>;

/**
 * The hero visual: tech "planets" orbiting the avatar core. Pure CSS
 * animation. Each ring rotates and each label counter-rotates so text stays
 * upright. Rings and planets come from data/skills.ts.
 */
export function OrbitSystem() {
  const tiltRef = useRef<HTMLDivElement>(null);
  useTilt(tiltRef, 12);

  return (
    <div className={styles.stage}>
      <div className={styles.system} ref={tiltRef} role="img" aria-label={`Tech stack orbiting ${profile.name}: ${orbitRings.flatMap((r) => r.items).join(', ')}`}>
        <div className={styles.halo} aria-hidden="true" />

        {orbitRings.map((ring, ringIndex) => {
          const ringStyle: OrbitVars = {
            '--r': ring.radius,
            '--duration': `${ring.duration}s`,
            '--direction': ring.reverse ? 'reverse' : 'normal',
          };
          return (
            <div key={ringIndex} className={styles.ring} style={ringStyle} aria-hidden="true">
              {ring.items.map((item, i) => {
                const angle = (360 / ring.items.length) * i + ringIndex * 25;
                const planetStyle: OrbitVars = { '--angle': `${angle}deg` };
                return (
                  <span key={item} className={styles.planet} style={planetStyle}>
                    <span className={styles.counter}>
                      <span className={`${styles.label} ${styles[`tone${ringIndex}`] ?? ''}`}>{item}</span>
                    </span>
                  </span>
                );
              })}
            </div>
          );
        })}

        <div className={styles.core} aria-hidden="true">
          <span className={styles.initials}>{profile.initials}</span>
        </div>
      </div>

      <div className={`card ${styles.idCard}`}>
        <span className={styles.idDot} aria-hidden="true" />
        <span>
          <strong>{profile.name}</strong>
          <span className={styles.idRole}>{profile.role} · Player 1</span>
        </span>
      </div>
    </div>
  );
}
