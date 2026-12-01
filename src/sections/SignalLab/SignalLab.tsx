import { useState } from 'react';
import { Cpu } from 'lucide-react';
import { telemetryChannels } from '../../data/skills';
import { unlockAchievement } from '../../features/achievements/store';
import { LineChart } from '../../components/charts/LineChart';
import { Reveal } from '../../components/ui/Reveal';
import { Section } from '../../components/ui/Section';
import { Tabs } from '../../components/ui/Tabs';
import type { SectionProps } from '../../types/portfolio';
import styles from './SignalLab.module.css';

export function SignalLab({ id }: SectionProps) {
  const [channelId, setChannelId] = useState(telemetryChannels[0].id);
  const channel = telemetryChannels.find((c) => c.id === channelId) ?? telemetryChannels[0];

  const select = (next: string) => {
    setChannelId(next);
    if (next !== telemetryChannels[0].id) unlockAchievement('analyst');
  };

  return (
    <Section
      id={id}
      eyebrow="Impact snapshot · Signal lab"
      title="A quick read of the strengths I bring to engineering work."
    >
      <div className={styles.grid}>
        <Reveal className={`card ${styles.panel}`}>
          <div className={styles.panelHead}>
            <div>
              <span className={styles.kicker}>Capability map</span>
              <h3>{channel.title}</h3>
            </div>
            <span className={styles.live}>
              <span aria-hidden="true" /> live telemetry
            </span>
          </div>

          <Tabs
            items={telemetryChannels.map((c) => ({ id: c.id, label: c.label }))}
            activeId={channelId}
            onChange={select}
            label="Telemetry channel"
            idPrefix={id}
            className={styles.filters}
            tabClassName={styles.filter}
          />

          <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${channelId}`}>
            <LineChart points={channel.values} label={channel.title} />
          </div>
          <p className={styles.note}>
            {channel.note} <span className={styles.disclaimer}>Self-assessed.</span>
          </p>
        </Reveal>

        <Reveal className={`card ${styles.side}`} delay={0.1}>
          <span className={styles.sideIcon}>
            <Cpu size={22} aria-hidden="true" />
          </span>
          <p className="eyebrow">Rust · WebAssembly</p>
          <h3>Performance-minded engineering, kept practical.</h3>
          <p>
            In data-heavy planning tools the UI thread is precious. I’ve used Rust compiled to WebAssembly for heavier
            business logic, so complex calculations don’t slow the interface down. I reach for it when profiling shows
            JavaScript is the bottleneck, not by default.
          </p>
          <ul className="chip-list">
            <li className="chip">Rust</li>
            <li className="chip">WebAssembly</li>
            <li className="chip">Profiling</li>
          </ul>
        </Reveal>
      </div>
    </Section>
  );
}
