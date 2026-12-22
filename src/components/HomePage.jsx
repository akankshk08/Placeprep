import React from 'react';
import { Zap, Code2, Building2, FileText, Target, Youtube, CheckSquare, Key, Lock, FilePlus2, Bookmark, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import CompanySearch from './search/CompanySearch';
import CompanyLogo from './ui/CompanyLogo';

const POPULAR = [
  { name: 'Amazon' }, { name: 'Microsoft' },
  { name: 'Google' }, { name: 'Meta' },
  { name: 'TCS' }, { name: 'Infosys' },
  { name: 'Nvidia' }, { name: 'Qualcomm' },
  { name: 'Flipkart' }, { name: 'Goldman Sachs' },
  { name: 'Adobe' }, { name: 'Wipro' },
];

const HOW_IT_WORKS = [
  { title: 'Search a company', desc: 'Type any company — big tech, service, startup, anyone.' },
  { title: 'AI builds your prep plan', desc: 'Company-specific questions, topics, and a week-by-week roadmap, generated on the spot.' },
  { title: 'Practice until ready', desc: 'Solve, bookmark, track progress — one place instead of ten tabs.' },
];

const FEATURES = [
  { icon: Building2, label: 'Company Intel', desc: 'Overview, products, hiring process' },
  { icon: Code2, label: 'DSA + CS Core', desc: 'DSA, OS, DBMS, CN topics' },
  { icon: FileText, label: 'Interview Prep', desc: 'Questions with model answers' },
  { icon: Target, label: 'ATS Analyzer', desc: 'Score your resume for the role' },
  { icon: Youtube, label: 'Video Resources', desc: 'Curated, verified YouTube playlists' },
  { icon: CheckSquare, label: 'Progress Tracker', desc: 'Track your prep journey' },
];

export default function HomePage() {
  const { setCompany, toggleSettings, setSection } = useApp();

  // Key is pre-configured in .env — no warning needed unless overridden
  const hasKey = !!(localStorage.getItem('gemini_api_key') || import.meta.env.VITE_GEMINI_API_KEY);
  const lastCompany = localStorage.getItem('pp_last_company');

  return (
    <div className="home-page">

      {/* ── Continue where you left off ── */}
      {lastCompany && (
        <div className="home-notice">
          <div className="home-notice-text">
            <span>
              Continue preparing for{' '}
              <strong>{lastCompany}</strong>?
            </span>
          </div>
          <button className="btn btn-secondary" onClick={() => setCompany(lastCompany)}>
            Continue →
          </button>
        </div>
      )}

      {/* ── API Key Warning (only if truly missing) ── */}
      {!hasKey && (
        <div className="home-notice home-notice-warning">
          <div className="home-notice-text">
            <Key size={17} strokeWidth={1.8} />
            <span>Add a Gemini API key to enable AI features.</span>
          </div>
          <button className="btn btn-secondary" onClick={toggleSettings}>
            Set API Key
          </button>
        </div>
      )}

      {/* Hero badge */}
      <div className="home-hero-badge">
        <Zap size={14} strokeWidth={1.8} /> AI-Powered Placement Prep
      </div>

      {/* Headline */}
      <h1 className="home-hero-title">
        Crack Any Company's{' '}
        <span>Placement</span>{' '}
        with AI
      </h1>

      <p className="home-hero-sub">
        Enter any company name — get a complete prep guide covering DSA, interview questions,
        resume tips, ATS analysis, videos and a personalized roadmap.
      </p>

      {/* Search */}
      <CompanySearch isHome={true} />

      {/* How it works — the short version of "why this exists" */}
      <div className="home-how">
        {HOW_IT_WORKS.map((s, i) => (
          <div className="home-how-step" key={s.title}>
            <div className="home-how-num">{i + 1}</div>
            <div>
              <div className="home-how-title">{s.title}</div>
              <div className="home-how-desc">{s.desc}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Popular companies */}
      <div className="home-section">
        <div className="home-section-label">
          Popular Companies
        </div>
        <div className="home-popular">
          {POPULAR.map((c) => (
            <button type="button" key={c.name} className="home-popular-tag" onClick={() => setCompany(c.name)}>
              <CompanyLogo name={c.name} />
              <span>{c.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Standalone tools — no company needed */}
      <div className="home-section">
        <div className="grid-2">
          <button className="feature-tile feature-tile-primary" onClick={() => setSection('resumeBuilder')}>
            <div className="feature-tile-icon">
              <FilePlus2 size={19} strokeWidth={1.8} />
            </div>
            <div className="feature-tile-body">
              <div className="feature-tile-title">
                Resume Builder
                <ArrowRight size={16} strokeWidth={1.8} className="feature-tile-arrow" />
              </div>
              <div className="feature-tile-desc">Build &amp; download as PDF</div>
            </div>
          </button>
          <button className="feature-tile feature-tile-primary" onClick={() => setSection('bookmarks')}>
            <div className="feature-tile-icon">
              <Bookmark size={19} strokeWidth={1.8} />
            </div>
            <div className="feature-tile-body">
              <div className="feature-tile-title">
                Bookmarks
                <ArrowRight size={16} strokeWidth={1.8} className="feature-tile-arrow" />
              </div>
              <div className="feature-tile-desc">Saved questions &amp; notes</div>
            </div>
          </button>
        </div>
      </div>

      {/* Feature grid — descriptive only: these live inside a company's workspace,
          so they're not clickable here. Search a company above to unlock them. */}
      <div className="home-section">
        <div className="home-section-label">
          <Lock size={14} strokeWidth={1.8} /> Unlocked Once You Search a Company
        </div>
        <div className="grid-3">
          {FEATURES.map((f) => (
            <div key={f.label} className="feature-tile feature-tile-static">
              <div className="feature-tile-icon">
                <f.icon size={19} strokeWidth={1.8} />
              </div>
              <div className="feature-tile-body">
                <div className="feature-tile-title">{f.label}</div>
                <div className="feature-tile-desc">{f.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
