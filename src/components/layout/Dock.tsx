import type { SectionConfig } from '../../types/portfolio';
import styles from './Dock.module.css';

interface DockProps {
  items: SectionConfig[];
  activeId: string;
}

/** Floating bottom navigation with tooltips. Highlights the section in view. */
export function Dock({ items, activeId }: DockProps) {
  return (
    <nav className={styles.dock} aria-label="Section navigation">
      <ul className={styles.list}>
        {items.map(({ id, label, icon: Icon }) => {
          const active = id === activeId;
          return (
            <li key={id}>
              <a
                href={`#${id}`}
                className={styles.link}
                data-label={label}
                aria-label={label}
                aria-current={active ? 'location' : undefined}
              >
                <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
