import { motion } from 'motion/react';
import { terminalScript } from '../../data/profile';
import styles from './About.module.css';

/** A terminal window whose lines "type in" one by one when scrolled into view. */
export function TerminalLog() {
  return (
    <div className={`${styles.terminal} theme-dark`}>
      <div className={styles.terminalBar} aria-hidden="true">
        <span />
        <span />
        <span />
        <p className="mono">~/guruvikram — zsh</p>
      </div>
      <motion.pre
        className={styles.terminalBody}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.4 }}
        variants={{ visible: { transition: { staggerChildren: 0.22 } } }}
      >
        {terminalScript.map((line, i) => (
          <motion.code
            key={i}
            className={styles[line.kind]}
            variants={{ hidden: { opacity: 0, x: -6 }, visible: { opacity: 1, x: 0 } }}
          >
            {line.kind === 'cmd' ? '$ ' : line.kind === 'ok' ? '✔ ' : ''}
            {line.text}
          </motion.code>
        ))}
        <span className={styles.caret} aria-hidden="true" />
      </motion.pre>
    </div>
  );
}
