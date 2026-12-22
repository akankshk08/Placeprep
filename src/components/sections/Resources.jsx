import React, { useEffect, useState } from 'react';
import { Library, ExternalLink, BookOpen, Github, Star, Filter, Clock, Globe, Code2, GraduationCap, Inbox } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import LoadingSection from '../ui/LoadingSection';
import ErrorSection from '../ui/ErrorSection';

const levelColor = { Beginner: 'badge-neutral', Intermediate: 'badge-neutral', Advanced: 'badge-neutral' };

const tabConfig = [
  { id: 'websites',  label: 'Websites' },
  { id: 'courses',   label: 'Courses' },
  { id: 'books',     label: 'Books' },
  { id: 'repos',     label: 'GitHub' },
  { id: 'practice',  label: 'Practice' },
];

function ResourceLink({ href, children }) {
  return (
    <a href={href || '#'} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', display: 'block' }}>
      {children}
    </a>
  );
}

function WebsiteCard({ w }) {
  return (
    <ResourceLink href={w.url}>
      <div className="resource-item">
        <div className="resource-item-left">
          <div className="resource-icon"><Globe size={18} /></div>
          <div>
            <div className="resource-name">{w.name}</div>
            <div className="resource-desc">{w.description}{w.subject ? ` · ${w.subject}` : ''}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexShrink: 0 }}>
          <span className={`badge ${w.free ? 'badge-accent' : 'badge-teal'}`}>{w.free ? 'FREE' : 'PAID'}</span>
          <ExternalLink size={14} color="var(--text-muted)" />
        </div>
      </div>
    </ResourceLink>
  );
}

function CourseCard({ c }) {
  return (
    <ResourceLink href={c.url}>
      <div className="card clickable-card" style={{ marginBottom: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', flex: 1 }}>
            <div className="resource-icon"><GraduationCap size={18} /></div>
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.925rem', marginBottom: 4 }}>{c.name}</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{c.platform}{c.subject ? ` · ${c.subject}` : ''}</div>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5, alignItems: 'flex-end', flexShrink: 0 }}>
            <span className={`badge ${c.free ? 'badge-accent' : 'badge-teal'}`}>{c.free ? 'FREE' : 'PAID'}</span>
            {c.level && <span className={`badge ${levelColor[c.level] || 'badge-medium'}`} style={{ fontSize: '0.8rem' }}>{c.level}</span>}
          </div>
        </div>
        {c.duration && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 10, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            <Clock size={12} /> {c.duration}
          </div>
        )}
      </div>
    </ResourceLink>
  );
}

function BookCard({ b }) {
  return (
    <div className="card" style={{ marginBottom: 10 }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
        <div className="resource-icon"><BookOpen size={18} /></div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: '0.925rem', marginBottom: 3 }}>{b.name}</div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 8 }}>by {b.author}{b.subject ? ` · ${b.subject}` : ''}</div>
          {b.why && <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{b.why}</div>}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5, alignItems: 'flex-end', flexShrink: 0 }}>
          {b.level && <span className={`badge ${levelColor[b.level] || 'badge-medium'}`}>{b.level}</span>}
          <span className={`badge ${b.free ? 'badge-accent' : 'badge-teal'}`}>{b.free ? 'FREE' : 'PAID'}</span>
        </div>
      </div>
    </div>
  );
}

function RepoCard({ r }) {
  return (
    <ResourceLink href={r.url}>
      <div className="card clickable-card" style={{ marginBottom: 10 }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          <div className="resource-icon"><Github size={18} /></div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600, fontSize: '0.925rem', marginBottom: 4 }}>{r.name}</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 6, lineHeight: 1.5 }}>{r.description}</div>
            {r.stars && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                <Star size={13} /> {r.stars} stars
              </div>
            )}
          </div>
          <ExternalLink size={14} color="var(--text-muted)" style={{ flexShrink: 0 }} />
        </div>
      </div>
    </ResourceLink>
  );
}

function PracticeCard({ p }) {
  return (
    <ResourceLink href={p.url}>
      <div className="resource-item">
        <div className="resource-item-left">
          <div className="resource-icon"><Code2 size={18} /></div>
          <div>
            <div className="resource-name">{p.name}</div>
            <div className="resource-desc">{p.description}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexShrink: 0 }}>
          {p.focus && <span className="badge badge-teal" style={{ fontSize: '0.8rem' }}>{p.focus}</span>}
          <ExternalLink size={14} color="var(--text-muted)" />
        </div>
      </div>
    </ResourceLink>
  );
}

export default function Resources() {
  const { state, loadSection } = useApp();
  const s = state.sectionData['resources'];
  const [tab, setTab]       = useState('websites');
  const [freeOnly, setFree] = useState(false);

  useEffect(() => { loadSection('resources'); }, []);

  if (!s || s.loading) return <LoadingSection title="Loading Resources…" />;
  if (s.error)         return <ErrorSection error={s.error} section="resources" />;
  const d = s.data;

  const counts = {
    websites: d.websites?.length    || 0,
    courses:  d.courses?.length     || 0,
    books:    d.books?.length       || 0,
    repos:    d.githubRepos?.length || 0,
    practice: d.practiceLinks?.length || 0,
  };

  const filterFree = (arr) => freeOnly ? arr?.filter(x => x.free !== false) : arr;

  return (
    <div>
      <div className="section-header">
        <div className="section-icon section-icon-yellow"><Library size={24} /></div>
        <div>
          <h1 className="section-title">Learning Resources</h1>
          <p className="section-subtitle">Curated prep material for {state.company}</p>
        </div>
      </div>

      {/* Tab bar + Free filter toggle */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {tabConfig.map(t => (
            <button key={t.id}
              onClick={() => setTab(t.id)}
              className={`subtab ${tab === t.id ? 'active' : ''}`}>
              {t.label}
              <span className="count-badge">
                {counts[t.id]}
              </span>
            </button>
          ))}
        </div>

        <button onClick={() => setFree(!freeOnly)} className={`subtab ${freeOnly ? 'active' : ''}`}>
          <Filter size={14} /> {freeOnly ? 'FREE only ✓' : 'Show all'}
        </button>
      </div>

      {/* Content */}
      {tab === 'websites' && (filterFree(d.websites) || []).map((w, i) => <WebsiteCard key={i} w={w} />)}
      {tab === 'courses'  && (filterFree(d.courses)  || []).map((c, i) => <CourseCard  key={i} c={c} />)}
      {tab === 'books'    && (d.books || []).map((b, i) => <BookCard key={i} b={b} />)}
      {tab === 'repos'    && (d.githubRepos    || []).map((r, i) => <RepoCard    key={i} r={r} />)}
      {tab === 'practice' && (d.practiceLinks || []).map((p, i) => <PracticeCard key={i} p={p} />)}

      {/* Empty state */}
      {((tab === 'websites' && !d.websites?.length) || (tab === 'courses' && !d.courses?.length) ||
        (tab === 'books' && !d.books?.length) || (tab === 'repos' && !d.githubRepos?.length) ||
        (tab === 'practice' && !d.practiceLinks?.length)) && (
        <div className="empty-state">
          <div className="empty-state-icon"><Inbox className="inline-icon" size={16} /></div>
          <div className="empty-state-title">No resources in this category</div>
        </div>
      )}
    </div>
  );
}
