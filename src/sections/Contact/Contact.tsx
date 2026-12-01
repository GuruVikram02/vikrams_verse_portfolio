import { useState } from 'react';
import { Check, Copy, Mail, MapPin, Phone, Send } from 'lucide-react';
import { profile } from '../../data/profile';
import { unlockAchievement } from '../../features/achievements/store';
import { GithubIcon } from '../../components/icons/GithubIcon';
import { Reveal } from '../../components/ui/Reveal';
import type { SectionProps } from '../../types/portfolio';
import styles from './Contact.module.css';

const markContact = () => unlockAchievement('first-contact');

export function Contact({ id }: SectionProps) {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      markContact();
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  return (
    <section id={id} className={styles.section} aria-labelledby={`${id}-heading`}>
      <div className="container">
        <Reveal className={`card ${styles.panel}`}>
          <div className={styles.copy}>
            <p className="eyebrow">Contact · Open a channel</p>
            <h2 id={`${id}-heading`}>
              Let’s build reliable, scalable products <span className="gradient-text">together.</span>
            </h2>
            <p className={styles.lead}>
              I’m open to full stack developer roles where you own features end to end, from the interface down to the
              API. The fastest way to reach me is email.
            </p>
            <div className={styles.ctaRow}>
              <a className="btn btn-primary" href={`mailto:${profile.email}`} onClick={markContact}>
                <Send size={16} aria-hidden="true" /> Send an email
              </a>
              <button type="button" className="btn btn-ghost" onClick={copyEmail}>
                {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
                {copied ? 'Copied!' : 'Copy email'}
              </button>
            </div>
          </div>

          <ul className={styles.channels}>
            <li>
              <a href={`mailto:${profile.email}`} onClick={markContact}>
                <Mail size={18} aria-hidden="true" />
                <span>
                  <small>Email</small>
                  {profile.email}
                </span>
              </a>
            </li>
            <li>
              <a href={`tel:${profile.phone.replace(/\s/g, '')}`} onClick={markContact}>
                <Phone size={18} aria-hidden="true" />
                <span>
                  <small>Phone</small>
                  {profile.phone}
                </span>
              </a>
            </li>
            <li>
              <a href={profile.github} target="_blank" rel="noreferrer" onClick={markContact}>
                <GithubIcon size={18} />
                <span>
                  <small>GitHub</small>@{profile.githubHandle}
                </span>
              </a>
            </li>
            <li>
              <div>
                <MapPin size={18} aria-hidden="true" />
                <span>
                  <small>Base</small>
                  {profile.location}
                </span>
              </div>
            </li>
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
