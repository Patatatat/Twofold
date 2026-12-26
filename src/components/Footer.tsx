import { Github, Scale, ShieldCheck } from 'lucide-react';
import { TwofoldLogo } from './TwofoldLogo';

const GITHUB_REPO_URL = 'https://github.com/Patatatat/Twofold';
const LICENSE_URL = 'https://github.com/Patatatat/Twofold/blob/main/LICENSE';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <TwofoldLogo />
          <p className="footer-note">
            Two words. Infinite possibilities. 100% client-side, free, and open source — no accounts, no tracking, and everything stays in your browser.
          </p>
        </div>

        <div className="footer-links">
          <a href={GITHUB_REPO_URL} target="_blank" rel="noopener noreferrer">
            <Github size={16} aria-hidden="true" />
            <span>GitHub</span>
          </a>
          <a href={LICENSE_URL} target="_blank" rel="noopener noreferrer">
            <Scale size={16} aria-hidden="true" />
            <span>MIT License</span>
          </a>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)' }}>
            <ShieldCheck size={16} aria-hidden="true" />
            <span>Privacy-first</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
