import React, { useEffect } from 'react';
import { Check, Users, DollarSign, Globe, Cpu, TrendingUp, Star, Briefcase, Code2, MessageSquare, FileText, Map, Youtube, CheckSquare, CheckCircle, Newspaper } from 'lucide-react';
import { useApp, NO_FETCH_SECTIONS } from '../../context/AppContext';
import LoadingSection from '../ui/LoadingSection';
import ErrorSection from '../ui/ErrorSection';

const QUICK_SECTIONS = [
  { id: 'roles',       icon: Briefcase,     label: 'Careers & Roles',      desc: 'All jobs + per-role prep guide' },
  { id: 'hiring',      icon: Users,         label: 'Hiring Process',       desc: 'Round-by-round breakdown' },
  { id: 'practice',    icon: MessageSquare, label: 'Practice',             desc: 'Interview Q&A, coding, aptitude, mock tests' },
  { id: 'dsa',         icon: Code2,         label: 'DSA Topics',           desc: 'Company-specific DSA patterns' },
  { id: 'resume',      icon: FileText,      label: 'Resume & ATS',         desc: 'Tips and resume scoring for this company' },
  { id: 'roadmap',     icon: Map,           label: 'Prep Roadmap',         desc: '12-week structured plan' },
  { id: 'videos',      icon: Youtube,       label: 'YouTube Videos',       desc: 'Curated video playlists' },
  { id: 'tracker',     icon: CheckSquare,   label: 'Placement Tracker',    desc: 'Track your progress' },
];

export default function CompanyOverview() {
  const { state, loadSection, setSection } = useApp();
  const s = state.sectionData['overview'];

  const handleNav = (id) => {
    setSection(id);
    if (!NO_FETCH_SECTIONS.includes(id)) loadSection(id);
  };
  useEffect(() => { loadSection('overview'); }, []);

  if (!s || s.loading) return <LoadingSection title="Company Overview" />;
  if (s.error) return <ErrorSection error={s.error} section="overview" />;

  const d = s.data;

  return (
    <div>
      {/* Banner */}
      <div className="company-banner">
        <div className="company-logo-big">{d.name?.[0] || '?'}</div>
        <div className="company-banner-info">
          <div className="company-banner-name">{d.fullName || d.name}</div>
          <div className="company-banner-tagline">{d.mission}</div>
          <div className="company-banner-tags">
            <span className="badge badge-accent">{d.industry}</span>
            {d.stockSymbol && d.stockSymbol !== 'N/A' && (
              <span className="badge badge-teal">{d.stockSymbol}</span>
            )}
            <span className="badge badge-orange"><Star size={12} /> {d.glassdoorRating}</span>
            <span className="badge badge-accent">{d.avgPackageFresher} Fresher</span>
          </div>
        </div>
      </div>

      {/* ── Recommended Path ── */}
      <div style={{
        marginBottom: 24, padding: '12px 16px',
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 8,
        display: 'flex', alignItems: 'center', gap: '6px 8px', flexWrap: 'wrap',
      }}>
        <div style={{ fontSize: '0.925rem', fontWeight: 600, flexShrink: 0, marginRight: 4 }}>
          Start Here:
        </div>
        {[
          { id: 'hiring',   label: 'Hiring Process' },
          { id: 'roles',    label: 'Roles Guide' },
          { id: 'roadmap',  label: 'Roadmap' },
          { id: 'subjects', label: 'Topics' },
          { id: 'practice', label: 'Practice' },
          { id: 'tracker',  label: 'Tracker' },
        ].map(({ id, label }, i, arr) => (
          <React.Fragment key={id}>
            <button className="btn btn-ghost" onClick={() => handleNav(id)} style={{ padding: '5px 10px', fontSize: '0.9rem', whiteSpace: 'nowrap' }}>
              {i + 1}. {label}
            </button>
            {i < arr.length - 1 && <span style={{ color: 'var(--border-strong)', fontSize: '0.9rem' }}>→</span>}
          </React.Fragment>
        ))}
      </div>

      {/* Stats */}
      <div className="grid-4" style={{ marginBottom: 28 }}>

        {[
          { icon: <Users size={20} />, value: d.employees, label: 'Employees' },
          { icon: <DollarSign size={20} />, value: d.revenue, label: 'Annual Revenue' },
          { icon: <TrendingUp size={20} />, value: d.marketCap, label: 'Market Cap' },
          { icon: <Globe size={20} />, value: d.founded, label: 'Founded' },
        ].map((stat, i) => (
          <div key={i} className="stat-card">
            <div style={{ color: 'var(--text-muted)', marginBottom: 8 }}>{stat.icon}</div>
            <div className="stat-value">{stat.value}</div>
            <div className="stat-label">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ marginBottom: 28 }}>
        <div className="card">
          <h3 style={{ marginBottom: 16, fontSize: '1rem' }}>About</h3>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: 16 }}>{d.description}</p>
          <div className="info-row">
            <span className="info-label">CEO</span>
            <span className="info-value">{d.ceo}</span>
          </div>
          <div className="info-row">
            <span className="info-label">Headquarters</span>
            <span className="info-value">{d.headquarters}</span>
          </div>
          <div className="info-row">
            <span className="info-label">Offices</span>
            <span className="info-value">{d.officeLocations?.join(', ')}</span>
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 16, fontSize: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Cpu size={18} color="var(--text-muted)" /> Tech Stack
          </h3>
          <div className="chip-grid" style={{ marginBottom: 20 }}>
            {d.techStack?.map((tech) => (
              <span key={tech} className="chip active">{tech}</span>
            ))}
          </div>
          <h4 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: 10 }}>CULTURE</h4>
          {d.cultureHighlights?.map((c, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, fontSize: '0.925rem', color: 'var(--text-secondary)' }}>
              <Check size={15} color="var(--primary)" style={{ flexShrink: 0 }} /> {c}
            </div>
          ))}
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 36 }}>
        <div className="card">
          <h3 style={{ marginBottom: 16, fontSize: '1rem' }}><CheckCircle className="inline-icon" size={16} />Why Join {d.name}</h3>
          {d.whyJoin?.map((r, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 10 }}>
              <Check size={15} color="var(--primary)" style={{ marginTop: 5, flexShrink: 0 }} />
              <span style={{ fontSize: '0.925rem', color: 'var(--text-secondary)' }}>{r}</span>
            </div>
          ))}
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 16, fontSize: '1rem' }}><Newspaper className="inline-icon" size={16} />Recent News & Trends</h3>
          {d.recentNews?.map((n, i) => (
            <div key={i} style={{
              padding: '10px 0', borderBottom: i < d.recentNews.length - 1 ? '1px solid var(--border)' : 'none',
              fontSize: '0.925rem', color: 'var(--text-secondary)'
            }}>
              {n}
            </div>
          ))}
        </div>
      </div>

      {/* ── Quick Navigation ── */}
      <div>
        <div style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: 16 }}>
          Explore All Prep Features
        </div>
        <div className="grid-3">
          {QUICK_SECTIONS.map((sec) => (
            <div
              key={sec.id}
              className="card clickable-card"
              onClick={() => handleNav(sec.id)}
              style={{ padding: 16 }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                <sec.icon size={18} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                <span style={{ fontWeight: 600, fontSize: '0.925rem' }}>{sec.label}</span>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', paddingLeft: 28 }}>{sec.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
