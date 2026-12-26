import { Github, Moon, Sun } from 'lucide-react';
import { ThemeMode } from '../types/twofold';
import { TwofoldLogo } from './TwofoldLogo';

interface NavbarProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  savedCount: number;
}

const GITHUB_REPO_URL = 'https://github.com/Patatatat/Twofold';

export function Navbar({ theme, onToggleTheme, savedCount }: NavbarProps) {
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <a href="#generator" aria-label="Twofold home">
          <TwofoldLogo />
        </a>

        <nav className="nav-links" aria-label="Primary navigation">
          <a className="nav-link" href="#generator">
            Generator
          </a>
          <a className="nav-link" href="#workshop">
            Idea Studio
          </a>
          <a className="nav-link" href="#challenge">
            Challenge
          </a>
          <a className="nav-link" href="#library">
            Library
            {savedCount > 0 && <span className="nav-badge">{savedCount}</span>}
          </a>
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <a
            className="icon-btn"
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View Twofold on GitHub"
            title="GitHub repository"
          >
            <Github size={18} />
          </a>
        </div>
      </div>
    </header>
  );
}
