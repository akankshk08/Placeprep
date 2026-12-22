import React, { useEffect, useState } from 'react';
import { MessageSquare, ChevronDown, ChevronUp, Search, Copy, CheckCheck, ExternalLink, Code2, Brain, Users, Cpu, Plus, RefreshCw, Layers, Inbox } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import LoadingSection from '../ui/LoadingSection';
import ErrorSection from '../ui/ErrorSection';
import { fetchSection, fetchMoreQuestions } from '../../api/gemini';
import BookmarkButton from '../ui/BookmarkButton';

const diffColor = { Easy: 'badge-low', Medium: 'badge-medium', Hard: 'badge-high' };
const freqColor = { 'Very Common': 'badge-neutral', 'Common': 'badge-neutral', 'Rare': 'badge-neutral' };

function QCard({ q, index }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyAnswer = () => {
    navigator.clipboard.writeText(q.answer || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="question-card">
      <div className="question-head">
        <div style={{ display: 'flex', gap: 6, flex: 1 }}>
          <div className="item-number item-number--dot">
            {index + 1}
          </div>
          <p className="question-text" style={{ flex: 1, marginBottom: 0 }}>{q.question}</p>
        </div>
        <div className="question-head-badges">
          {q.difficulty && <span className={`badge ${diffColor[q.difficulty] || 'badge-medium'}`}>{q.difficulty}</span>}
          {q.frequency && <span className={`badge ${freqColor[q.frequency] || 'badge-medium'}`} style={{ fontSize: '0.8rem' }}>{q.frequency}</span>}
          {q.topic && <span className="badge badge-accent" style={{ fontSize: '0.8rem' }}>{q.topic}</span>}
          {q.trait && <span className="badge badge-teal" style={{ fontSize: '0.8rem' }}>{q.trait}</span>}
          <BookmarkButton section="interviewQs" sectionLabel="Interview Questions" question={q.question} answer={q.answer} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
        <button className="answer-toggle" style={{ flex: 1 }} onClick={() => setOpen(!open)}>
          {open ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          {open ? 'Hide Answer' : 'View Model Answer'}
        </button>
        {q.leetcodeLink && (
          <a href={q.leetcodeLink} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
            <button className="btn btn-secondary" style={{ padding: '7px 12px', fontSize: '0.925rem' }}>
              <Code2 size={13} /> LeetCode
            </button>
          </a>
        )}
        {open && (
          <button onClick={copyAnswer} className="btn btn-ghost" style={{ padding: '6px 12px', fontSize: '0.9rem' }}>
            {copied ? <><CheckCheck size={12} color="var(--green)" /> Copied!</> : <><Copy size={12} /> Copy</>}
          </button>
        )}
      </div>

      {open && (
        <div className="answer-text" style={{ marginTop: 12 }}>
          <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.85 }}>{q.answer}</div>
          {q.tip && (
            <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
              <strong>Tip:</strong> {q.tip}
            </div>
          )}
          {q.why && (
            <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
              <strong>Why they ask:</strong> {q.why}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const tabConfig = [
  { id: 'technical',      label: 'Technical',      icon: Cpu, desc: 'OOP · OS · DBMS · CN · Core CS Concepts',  keys: ['technical'] },
  { id: 'dsa',            label: 'DSA / Coding',   icon: Code2, desc: 'Actual coding problems asked at this company', keys: ['dsa'] },
  { id: 'systemDesign',   label: 'System Design',  icon: Brain, desc: 'High-level and low-level design questions',    keys: ['systemDesign', 'system_design'] },
  { id: 'hr',             label: 'HR',             icon: Users, desc: 'Company-tailored HR and motivational questions', keys: ['hr'] },
  { id: 'behavioral',     label: 'Behavioral',     icon: MessageSquare, desc: 'STAR format situational questions',             keys: ['behavioral', 'situational'] },
  { id: 'advanced',       label: 'Advanced',       icon: Layers, desc: 'Expert-level technical and role-specific',      keys: ['advanced_technical', 'role_specific'] },
];

// Merge questions from multiple keys
function pickQuestions(data, keys) {
  let arr = [];
  keys.forEach(k => { if (Array.isArray(data[k])) arr = [...arr, ...data[k]]; });
  return arr;
}

export default function InterviewQuestions() {
  const { state, dispatch } = useApp();
  const s = state.sectionData['interviewQs'];
  const [tab, setTab]           = useState('technical');
  const [search, setSearch]     = useState('');
  const [extraData, setExtra]   = useState({});   // merged extra batches
  const [loading2, setLoading2] = useState(false);
  const [loading3, setLoading3] = useState(false);
  const [loaded2, setLoaded2]   = useState(false);
  const [loaded3, setLoaded3]   = useState(false);

  // Force fresh fetch — clear cache and reload
  const forceReload = () => {
    dispatch({ type: 'SECTION_LOADING', section: 'interviewQs' });
    fetchSection(state.company, 'interviewQs')
      .then(data => dispatch({ type: 'SECTION_SUCCESS', section: 'interviewQs', data }))
      .catch(err => dispatch({ type: 'SECTION_ERROR', section: 'interviewQs', error: err.message }));
  };

  useEffect(() => {
    if (!s?.data && !s?.loading) forceReload();
  }, []);

  // Load extra batch
  const loadMore = async (batch) => {
    if (batch === 2) { setLoading2(true); }
    else             { setLoading3(true); }
    try {
      const d = await fetchMoreQuestions(state.company, 'Software Engineer', batch);
      setExtra(prev => {
        const merged = { ...prev };
        Object.entries(d).forEach(([k, v]) => {
          if (Array.isArray(v)) merged[k] = [...(merged[k] || []), ...v];
        });
        return merged;
      });
      if (batch === 2) setLoaded2(true);
      else             setLoaded3(true);
    } catch (e) {
      console.error('Load more failed', e);
    }
    if (batch === 2) setLoading2(false);
    else             setLoading3(false);
  };

  if (!s || s.loading) return <LoadingSection title="Loading Interview Questions…" subtitle="Fetching company-specific questions from reports" />;
  if (s.error) return <ErrorSection error={s.error} section="interviewQs" onRetry={forceReload} />;

  const base = s.data || {};

  // Build combined data (base + extra)
  const combined = { ...base };
  Object.entries(extraData).forEach(([k, v]) => {
    combined[k] = [...(combined[k] || []), ...v];
  });

  // Count across all categories
  const getCount = (t) => pickQuestions(combined, t.keys).length;
  const total = tabConfig.reduce((n, t) => n + getCount(t), 0);

  const activeTab = tabConfig.find(t => t.id === tab);
  const questions = pickQuestions(combined, activeTab?.keys || []);
  const filtered  = search ? questions.filter(q => q.question?.toLowerCase().includes(search.toLowerCase())) : questions;

  return (
    <div>
      <div className="section-header">
        <div className="section-icon section-icon-yellow"><MessageSquare size={24} /></div>
        <div>
          <h1 className="section-title">Interview Questions</h1>
          <p className="section-subtitle">
            {state.company} — <strong>{total} questions</strong> from placed candidates
          </p>
        </div>
      </div>

      {/* Source credibility banner */}
      <div className="callout" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <span>Sourced from <strong>Glassdoor, AmbitionBox, LeetCode Discuss, InterviewBit</strong> — real questions by placed candidates</span>
        <button onClick={forceReload} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.9rem' }}>
          <RefreshCw size={12} /> Refresh
        </button>
      </div>

      {/* Tab bar */}
      <div className="subtab-bar">
        {tabConfig.map(t => {
          const Icon = t.icon;
          const cnt  = getCount(t);
          return (
            <button key={t.id} onClick={() => { setTab(t.id); setSearch(''); }}
              className={`subtab ${tab === t.id ? 'active' : ''}`}>
              <Icon size={15} />
              {t.label}
              <span className="count-badge">{cnt}</span>
            </button>
          );
        })}
      </div>

      {/* Active tab description */}
      {activeTab && (
        <div style={{ marginBottom: 16, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          <strong style={{ color: 'var(--text-primary)' }}>{activeTab.label}</strong> · {activeTab.desc} · {questions.length} questions for {state.company}
        </div>
      )}

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: 20 }}>
        <Search size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        <input type="text" value={search} onChange={e => setSearch(e.target.value)}
          placeholder={`Search ${tab} questions…`}
          className="form-input" style={{ paddingLeft: 38 }} />
      </div>

      {/* Questions */}
      {filtered.length > 0
        ? filtered.map((q, i) => <QCard key={i} q={q} index={i} />)
        : (
          <div className="empty-state">
            <div className="empty-state-icon">{search ? <Search size={26} /> : <Inbox size={26} />}</div>
            <div className="empty-state-title">{search ? 'No matches' : 'No questions in this category yet'}</div>
            {!search && <div className="empty-state-desc">Try loading more questions below</div>}
          </div>
        )
      }

      {/* ── Load More buttons ──────────────────────────────── */}
      <div style={{ marginTop: 32, paddingTop: 28, borderTop: '1px solid var(--border)', textAlign: 'center' }}>
        <div style={{ fontWeight: 600, fontSize: '1.05rem', marginBottom: 6 }}>Want more questions?</div>
        <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: 20 }}>
          Load additional batches with advanced, situational and role-specific questions from {state.company} interviews
        </div>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>

          <button onClick={() => !loaded2 && !loading2 && loadMore(2)} disabled={loaded2 || loading2}
            className={`btn ${loaded2 ? 'btn-secondary' : 'btn-primary'}`} style={{ cursor: loaded2 ? 'default' : 'pointer', opacity: loading2 ? 0.7 : 1 }}>
            {loading2 ? <><RefreshCw size={16} style={{ animation: 'spin 1s linear infinite' }} /> Loading…</> : loaded2 ? <><CheckCheck size={16} color="var(--success)" /> Batch 2 Loaded (+30 questions)</> : <><Plus size={16} /> Load More Questions (Batch 2)</>}
          </button>

          <button onClick={() => !loaded3 && !loading3 && loadMore(3)} disabled={loaded3 || loading3}
            className="btn btn-secondary" style={{ cursor: loaded3 ? 'default' : 'pointer', opacity: loading3 ? 0.7 : 1 }}>
            {loading3 ? <><RefreshCw size={16} style={{ animation: 'spin 1s linear infinite' }} /> Loading…</> : loaded3 ? <><CheckCheck size={16} color="var(--success)" /> Batch 3 Loaded (+26 questions)</> : <><Plus size={16} /> Load Advanced Questions (Batch 3)</>}
          </button>
        </div>

        {(loaded2 || loaded3) && (
          <div style={{ marginTop: 16, fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
            Total: {total} questions loaded — Check the "Advanced" tab for new content!
          </div>
        )}
      </div>
    </div>
  );
}
