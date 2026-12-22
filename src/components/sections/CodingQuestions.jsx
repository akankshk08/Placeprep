import React, { useEffect, useState } from 'react';
import { Terminal, ChevronDown, ChevronUp, ExternalLink, Search, Code2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import LoadingSection from '../ui/LoadingSection';
import ErrorSection from '../ui/ErrorSection';
import BookmarkButton from '../ui/BookmarkButton';

const diffColor  = { Easy: 'badge-low', Medium: 'badge-medium', Hard: 'badge-high' };
const freqColor = { 'Very Common': 'badge-neutral', 'Common': 'badge-neutral', 'Rare': 'badge-neutral' };

function CodingCard({ q, index }) {
  const [open, setOpen] = useState(false);

  const leetcodeUrl = `https://leetcode.com/problems/${q.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}/`;
  const gfgUrl      = `https://www.geeksforgeeks.org/search/?query=${encodeURIComponent(q.title)}`;

  return (
    <div className="card" style={{ marginBottom: 12 }}>

      {/* Header */}
      <div className="question-head" style={{ marginBottom: 10 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'baseline', flex: 1 }}>
          <div className="item-number item-number--dot">
            {index + 1}
          </div>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 600 }}>{q.title}</h3>
        </div>
        <div className="question-head-badges">
          <span className={`badge ${diffColor[q.difficulty] || 'badge-medium'}`}>{q.difficulty}</span>
          {q.frequency && <span className={`badge ${freqColor[q.frequency] || 'badge-medium'}`} style={{ fontSize: '0.8rem' }}>{q.frequency}</span>}
          {q.category && <span className="badge badge-accent" style={{ fontSize: '0.8rem' }}>{q.category}</span>}
          <BookmarkButton section="codingQs" sectionLabel="Coding Questions" question={q.title} answer={q.description} />
        </div>
      </div>

      <p style={{ fontSize: '0.925rem', color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 12 }}>{q.description}</p>

      {/* Tags */}
      {q.tags?.length > 0 && (
        <div className="chip-grid" style={{ marginBottom: 12 }}>
          {q.tags.map(t => <span key={t} className="chip" style={{ fontSize: '0.8rem' }}>{t}</span>)}
        </div>
      )}

      {/* Sample IO */}
      {(q.sampleInput || q.sampleOutput) && (
        <div className="split-2" style={{ gap: 10, marginBottom: 14 }}>
          {q.sampleInput && (
            <div className="code-block" style={{ padding: 12, overflowWrap: 'anywhere' }}>
              <div style={{ color: 'var(--text-muted)', marginBottom: 2, fontFamily: 'var(--font-sans)', fontSize: '0.85rem' }}>Input</div>
              <div>{q.sampleInput}</div>
            </div>
          )}
          {q.sampleOutput && (
            <div className="code-block" style={{ padding: 12, overflowWrap: 'anywhere' }}>
              <div style={{ color: 'var(--text-muted)', marginBottom: 2, fontFamily: 'var(--font-sans)', fontSize: '0.85rem' }}>Output</div>
              <div>{q.sampleOutput}</div>
            </div>
          )}
        </div>
      )}

      {/* Action row */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button className="answer-toggle" style={{ flex: 1 }} onClick={() => setOpen(!open)}>
          {open ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          {open ? 'Hide Approach' : 'View Hint & Approach'}
        </button>
        <a href={leetcodeUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
          <button className="btn btn-secondary" style={{ padding: '7px 12px', fontSize: '0.925rem' }}>
            <Code2 size={13} /> LeetCode
          </button>
        </a>
        <a href={gfgUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
          <button className="btn btn-secondary" style={{ padding: '7px 12px', fontSize: '0.925rem' }}>
            <ExternalLink size={13} /> GFG
          </button>
        </a>
      </div>

      {/* Approach panel */}
      {open && (
        <div className="answer-text" style={{ marginTop: 12 }}>
          {q.constraints && (
            <div style={{ marginBottom: 10 }}>
              <strong style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Constraints: </strong>
              <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.85rem', color: 'var(--text-primary)' }}>{q.constraints}</span>
            </div>
          )}
          {q.hint && (
            <div style={{ marginBottom: 10 }}>
              <strong>Hint:</strong> {q.hint}
            </div>
          )}
          {q.approach && (
            <div style={{ marginBottom: 10 }}>
              <strong>Approach: </strong>
              <span style={{ color: 'var(--text-secondary)' }}>{q.approach}</span>
            </div>
          )}
          <div style={{ display: 'flex', gap: '6px 20px', flexWrap: 'wrap', paddingTop: 12, borderTop: '1px solid var(--border-card)', marginTop: 8 }}>
            {q.timeComplexity  && <span>Time: <strong>{q.timeComplexity}</strong></span>}
            {q.spaceComplexity && <span>Space: <strong>{q.spaceComplexity}</strong></span>}
          </div>
        </div>
      )}
    </div>
  );
}

export default function CodingQuestions() {
  const { state, loadSection } = useApp();
  const s = state.sectionData['codingQs'];
  const [catFilter, setCatFilter]   = useState('All');
  const [diffFilter, setDiffFilter] = useState('All');
  const [search, setSearch]         = useState('');

  useEffect(() => { loadSection('codingQs'); }, []);

  if (!s || s.loading) return <LoadingSection title="Loading Coding Questions…" />;
  if (s.error)         return <ErrorSection error={s.error} section="codingQs" />;

  const qs = s.data?.questions || [];
  const categories  = ['All', ...new Set(qs.map(q => q.category).filter(Boolean))];
  const difficulties = ['All', 'Easy', 'Medium', 'Hard'];

  const filtered = qs.filter(q => {
    const matchCat  = catFilter  === 'All' || q.category   === catFilter;
    const matchDiff = diffFilter === 'All' || q.difficulty  === diffFilter;
    const matchSrc  = !search    || q.title?.toLowerCase().includes(search.toLowerCase()) || q.description?.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchDiff && matchSrc;
  });

  const counts = { Easy: qs.filter(q => q.difficulty === 'Easy').length, Medium: qs.filter(q => q.difficulty === 'Medium').length, Hard: qs.filter(q => q.difficulty === 'Hard').length };

  return (
    <div>
      <div className="section-header">
        <div className="section-icon section-icon-purple"><Terminal size={24} /></div>
        <div>
          <h1 className="section-title">Coding Questions</h1>
          <p className="section-subtitle">{state.company} · {qs.length} problems · Click LeetCode/GFG to solve</p>
        </div>
      </div>

      {/* Coding pattern */}
      {s.data?.codingPattern && (
        <div className="callout">
          <strong>Test Pattern: </strong>{s.data.codingPattern}
        </div>
      )}

      {/* Difficulty overview */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
        {[['Easy', 'var(--success)'], ['Medium', 'var(--warning)'], ['Hard', 'var(--error)']].map(([d, c]) => (
          <div key={d} onClick={() => setDiffFilter(diffFilter === d ? 'All' : d)}
            style={{ padding: '12px 16px', borderRadius: 10, background: 'var(--bg-card)', border: `1px solid ${diffFilter === d ? c : 'var(--border-card)'}`, cursor: 'pointer', textAlign: 'center', transition: 'var(--transition)' }}>
            <div style={{ fontSize: '1.4rem', fontWeight: 600, lineHeight: 1.4, color: c }}>{counts[d]}</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{d}</div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: 14 }}>
        <Search size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        <input type="text" value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search problems…"
          className="form-input" style={{ paddingLeft: 38 }} />
      </div>

      {/* Category chips */}
      <div className="chip-grid" style={{ marginBottom: 20 }}>
        {categories.map(c => <span key={c} className={`chip ${catFilter === c ? 'active' : ''}`} onClick={() => setCatFilter(c)}>{c}</span>)}
      </div>

      {/* Cards */}
      {filtered.length > 0
        ? filtered.map((q, i) => <CodingCard key={i} q={q} index={qs.indexOf(q)} />)
        : <div className="empty-state"><div className="empty-state-icon"><Search className="inline-icon" size={16} /></div><div className="empty-state-title">No problems match your filters</div></div>
      }
    </div>
  );
}
