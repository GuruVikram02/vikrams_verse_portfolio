import { useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MousePointer2 } from 'lucide-react';
import { skillCategories } from '../../data/skills';
import { padIndex } from '../../lib/format';
import { unlockAchievement } from '../../features/achievements/store';
import { Reveal } from '../../components/ui/Reveal';
import { Section } from '../../components/ui/Section';
import { Tabs } from '../../components/ui/Tabs';
import type { SectionProps } from '../../types/portfolio';
import styles from './Skills.module.css';

const HUE_STEP = 47;

export function Skills({ id }: SectionProps) {
  const [activeId, setActiveId] = useState(skillCategories[0].id);
  const viewed = useRef(new Set([skillCategories[0].id]));

  const activeIndex = skillCategories.findIndex((c) => c.id === activeId);
  const active = skillCategories[activeIndex];

  const select = (nextId: string) => {
    setActiveId(nextId);
    viewed.current.add(nextId);
    if (viewed.current.size === skillCategories.length) unlockAchievement('loadout');
  };

  return (
    <Section
      id={id}
      eyebrow="Skills · Loadout"
      title="Core technologies and strengths behind my product work."
    >
      <Reveal className={`card ${styles.explorer}`}>
        <Tabs
          items={skillCategories.map(({ id: catId, title }) => ({ id: catId, label: title }))}
          activeId={activeId}
          onChange={select}
          label="Skill categories"
          idPrefix={id}
          className={styles.tabs}
          tabClassName={styles.tab}
        />

        <div
          id={`${id}-panel`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-${activeId}`}
          className={styles.panel}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              className={styles.panelInner}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
            >
              <div className={styles.copy}>
                <span className={styles.index}>{padIndex(activeIndex, skillCategories.length)}</span>
                <h3>{active.title}</h3>
                <p>{active.description}</p>
              </div>
              <ul className={styles.items}>
                {active.items.map((item, i) => (
                  <li key={item} style={{ '--hue': (i * HUE_STEP + activeIndex * 60) % 360 } as CSSProperties}>
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>
        </div>

        <p className={styles.hint}>
          <MousePointer2 size={13} aria-hidden="true" /> Sweep your cursor across the chips quickly.
        </p>
      </Reveal>
    </Section>
  );
}
