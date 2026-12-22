import React, { useState, useEffect } from 'react';
import { Calculator, Brain, BookOpen, ChevronDown, ChevronUp, CheckCircle, XCircle, RefreshCw, AlertCircle, Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import LoadingSection from '../ui/LoadingSection';
import ErrorSection from '../ui/ErrorSection';
import BookmarkButton from '../ui/BookmarkButton';
import { fetchAptitude } from '../../api/gemini';

const diffColor = { Easy: 'badge-low', Medium: 'badge-medium', Hard: 'badge-high' };
const freqColor = { 'Very Common': 'badge-neutral', 'Common': 'badge-neutral', 'Rare': 'badge-neutral' };

function AptitudeCard({ q, index, showAnswer }) {
  const [selected, setSelected] = useState(null);
  const [revealed, setReveal] = useState(false);

  const isCorrect = selected !== null && selected === q.answer;

  return (
    <div className="card" style={{ marginBottom: 12 }}>
      {/* Header */}
      <div className="question-head" style={{ marginBottom: 14 }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', flex: 1 }}>
          <div className="item-number item-number--dot">
            {index + 1}
          </div>
          <p style={{ fontWeight: 600, fontSize: '0.925rem', lineHeight: 1.6 }}>{q.question}</p>
        </div>
        <div className="question-head-badges">
          {q.difficulty && <span className={`badge ${diffColor[q.difficulty] || 'badge-medium'}`}>{q.difficulty}</span>}
          {q.frequency && <span className={`badge ${freqColor[q.frequency] || 'badge-medium'}`} style={{ fontSize: '0.8rem' }}>{q.frequency}</span>}
          {q.topic && <span className="badge badge-accent" style={{ fontSize: '0.8rem' }}>{q.topic}</span>}
          <BookmarkButton section="aptitude" sectionLabel="Aptitude Practice" question={q.question} answer={q.solution} />
        </div>
      </div>

      {/* Options */}
      <div className="split-2" style={{ gap: 8, marginBottom: 14 }}>
        {q.options?.map((opt, i) => {
          const isThis = opt === selected || opt === q.answer && revealed;
          const isWrong = opt === selected && revealed && selected !== q.answer;
          const isRight = opt === q.answer && revealed;
          return (
            <button key={i} onClick={() => { if (!revealed) setSelected(opt); }}
              className={`option-btn ${isRight ? 'correct' : isWrong ? 'wrong' : isThis && !revealed ? 'selected' : ''} ${revealed ? 'locked' : ''}`}>
              {revealed && isRight && <CheckCircle size={14} color="var(--green)" />}
              {revealed && isWrong && <XCircle size={14} color="var(--red)" />}
              {opt}
            </button>
          );
        })}
      </div>

      {/* Action row */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {!revealed && (
          <button onClick={() => { if (selected || showAnswer) setReveal(true); }}
            disabled={!selected && !showAnswer}
            className={`btn ${selected ? 'btn-primary' : 'btn-secondary'}`} style={{ padding: '7px 14px' }}>
            {selected ? '✓ Submit Answer' : 'Select an option'}
          </button>
        )}
        {!revealed && (
          <button onClick={() => setReveal(true)}
            className="btn btn-ghost" style={{ padding: '7px 14px' }}>
            Show Answer
          </button>
        )}
        {revealed && selected && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 4px', color: isCorrect ? 'var(--green)' : 'var(--red)', fontWeight: 600, fontSize: '0.9rem' }}>
            {isCorrect ? <CheckCircle size={14} /> : <XCircle size={14} />}
            {isCorrect ? 'Correct!' : 'Incorrect'}
          </div>
        )}
        <button onClick={() => { setSelected(null); setReveal(false); }}
          className="btn btn-ghost" style={{ marginLeft: 'auto', padding: '7px 12px' }}>
          Reset
        </button>
      </div>

      {/* Solution */}
      {revealed && q.solution && (
        <div className="answer-text">
          <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>Solution:</div>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{q.solution}</div>
        </div>
      )}
    </div>
  );
}

const tabConfig = [
  { id: 'quantitative', label: 'Quantitative', icon: Calculator,  desc: 'Percentages, Speed, Profit/Loss, Ratios, Permutations' },
  { id: 'logical',      label: 'Logical',       icon: Brain,   desc: 'Series, Syllogism, Blood Relations, Coding-Decoding' },
  { id: 'verbal',       label: 'Verbal',        icon: BookOpen, desc: 'RC, Fill in Blanks, Grammar, Synonyms/Antonyms' },
];

export default function AptitudeSection() {
  const { state } = useApp();
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);
  const [tab, setTab]         = useState('quantitative');
  const [search, setSearch]   = useState('');
  const cacheKey = `aptitude_${state.company}`;

  // ignoreRef prevents a stale request (e.g. React StrictMode's dev double-invoke,
  // or a fast company change) from overwriting fresher already-rendered data.
  const load = async (ignoreRef) => {
    setLoading(true); setError(null);
    try {
      const d = await fetchAptitude(state.company, 'Software Engineer');
      if (ignoreRef.current) return;
      setData(d);
      sessionStorage.setItem(cacheKey, JSON.stringify(d));
    } catch (e) { if (!ignoreRef.current) setError(e.message); }
    finally { if (!ignoreRef.current) setLoading(false); }
  };

  useEffect(() => {
    const ignoreRef = { current: false };
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) { try { setData(JSON.parse(cached)); return; } catch (_) {} }
    load(ignoreRef);
    return () => { ignoreRef.current = true; };
  }, [state.company]);

  if (loading) return <LoadingSection title="Loading Aptitude Questions…" subtitle="Fetching company-specific test patterns" />;
  if (error)   return <ErrorSection error={error} onRetry={() => load({ current: false })} />;
  if (!data)   return null;

  const questions = data[tab] || [];
  const filtered = search ? questions.filter(q => q.question?.toLowerCase().includes(search.toLowerCase()) || q.topic?.toLowerCase().includes(search.toLowerCase())) : questions;

  return (
    <div>
      <div className="section-header">
        <div className="section-icon section-icon-purple"><Calculator size={24} /></div>
        <div>
          <h1 className="section-title">Aptitude Practice</h1>
          <p className="section-subtitle">{state.company} — {(data.quantitative?.length || 0) + (data.logical?.length || 0) + (data.verbal?.length || 0)} questions based on actual test patterns</p>
        </div>
      </div>

      {/* Company pattern banner */}
      {data.companyPattern && (
        <div className="callout">
          <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>{state.company} Test Format</div>
          <div style={{ fontSize: '0.925rem', color: 'var(--text-secondary)' }}>{data.companyPattern}</div>
          {data.testPlatform && <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: 6 }}>Platform: <strong>{data.testPlatform}</strong> · Cutoff: <strong>{data.cutoffInfo}</strong></div>}
        </div>
      )}

      {/* Important topics */}
      {data.importantTopics?.length > 0 && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
          {data.importantTopics.map((t, i) => (
            <span key={i} className={`badge ${t.mustDo ? 'badge-accent' : ''}`}>
              {t.topic} {t.weight && `(${t.weight})`}
            </span>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="subtab-bar">
        {tabConfig.map(t => {
          const cnt = data[t.id]?.length || 0;
          return (
            <button key={t.id} onClick={() => { setTab(t.id); setSearch(''); }}
              className={`subtab ${tab === t.id ? 'active' : ''}`}>
              {t.label}
              <span className="count-badge">{cnt}</span>
            </button>
          );
        })}
        <button onClick={load} className="subtab" style={{ marginLeft: 'auto' }}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Active tab desc */}
      <div style={{ marginBottom: 16, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
        {tabConfig.find(t=>t.id===tab)?.desc}
      </div>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: 20 }}>
        <Search size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder={`Search ${tab} questions…`}
          className="form-input" style={{ paddingLeft: 38 }} />
      </div>

      {/* Prep tips */}
      {data.prepTips?.length > 0 && (
        <div className="callout">
          <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>{state.company}-specific Tips</div>
          <ul style={{ margin: 0, padding: '0 0 0 16px' }}>
            {data.prepTips.map((t, i) => <li key={i} style={{ marginBottom: 4 }}>{t}</li>)}
          </ul>
        </div>
      )}

      {/* Questions */}
      {filtered.length > 0
        ? filtered.map((q, i) => <AptitudeCard key={i} q={q} index={i} showAnswer={false} />)
        : <div className="empty-state"><div className="empty-state-icon"><Search className="inline-icon" size={16} /></div><div className="empty-state-title">No questions found</div></div>
      }
    </div>
  );
}
