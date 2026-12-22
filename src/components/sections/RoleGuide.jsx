import React, { useEffect, useState, useRef } from 'react';
import {
  Briefcase, ArrowLeft, ChevronDown, ChevronUp, Clock, AlertTriangle,
  Code2, Copy, CheckCheck, Plus, RefreshCw, Search, BookOpen, Globe,
  ExternalLink, Youtube, Brain, Users, Cpu, MessageSquare, Layers,
  Calculator, Target, TrendingUp, Star, Award, Zap, CheckCircle,
  Wallet, ClipboardList, Building2, Lightbulb, ArrowRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { fetchRoleDetail, fetchCategoryBatch } from '../../api/gemini';
import LoadingSection from '../ui/LoadingSection';
import TopicLearningPage from './TopicLearningPage';

// ─────────────────────────────────────────────────────────────
// DESIGN TOKENS
// ─────────────────────────────────────────────────────────────
const TABS = [
  { id: 'overview',     label: 'Overview',       icon: Target },
  { id: 'technical',   label: 'Technical',      icon: Cpu },
  { id: 'dsa',         label: 'DSA / Coding',   icon: Code2 },
  { id: 'aptitude',    label: 'Aptitude',       icon: Calculator },
  { id: 'hr',          label: 'HR',             icon: Users },
  { id: 'behavioral',  label: 'Behavioral',     icon: MessageSquare },
  { id: 'systemDesign',label: 'System Design',  icon: Brain },
  { id: 'roleSpecific',label: 'Role-Specific',  icon: Layers },
  { id: 'process',     label: 'Interview Rounds',icon: Award },
  { id: 'roadmap',     label: 'Roadmap',        icon: TrendingUp },
  { id: 'resources',   label: 'Resources',      icon: BookOpen },
];

const diffClass = { Easy: 'badge-low', Medium: 'badge-medium', Hard: 'badge-high' };
const freqLabels = ['Very Common', 'Common', 'Rare'];

// ─────────────────────────────────────────────────────────────
// SMALL REUSABLE COMPONENTS
// ─────────────────────────────────────────────────────────────
function DiffBadge({ d }) {
  const c = diffClass[d]; if (!c) return null;
  return <span className={`badge ${c}`}>{d}</span>;
}
function FreqBadge({ f }) {
  if (!freqLabels.includes(f)) return null;
  return <span className="badge">{f}</span>;
}
function TopicBadge({ t }) {
  if (!t) return null;
  return <span className="badge" style={{ whiteSpace:'normal' }}>{t}</span>;
}

function CopyBtn({ text }) {
  const [done, setDone] = useState(false);
  const copy = () => { navigator.clipboard.writeText(text||''); setDone(true); setTimeout(()=>setDone(false),2000); };
  return (
    <button onClick={copy} className="btn btn-ghost" style={{ padding:'6px 12px', fontSize:'0.9rem' }}>
      {done ? <><CheckCheck size={14} color="var(--success)" /> Copied</> : <><Copy size={14} /> Copy</>}
    </button>
  );
}

function LoadMoreBtn({ onClick, loading, total, batchNum }) {
  return (
    <div style={{ textAlign:'center', marginTop:32, paddingTop:28, borderTop:'1px solid var(--border)' }}>
      <div style={{ fontSize:'0.9rem', color:'var(--text-secondary)', marginBottom:12 }}>
        Showing <strong style={{ color:'var(--text-primary)' }}>{total} questions</strong>
        {batchNum > 1 && <span> across {batchNum} batches</span>}
      </div>
      <button onClick={onClick} disabled={loading}
        className="btn btn-primary">
        {loading ? <><RefreshCw size={16} style={{ animation:'spin 1s linear infinite' }} /> Generating…</> : <><Plus size={16} /> Load 20 More Questions</>}
      </button>
      <div style={{ marginTop:8, fontSize:'0.8rem', color:'var(--text-muted)' }}>Click as many times as you need — each batch has fresh questions</div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// QUESTION CARDS
// ─────────────────────────────────────────────────────────────
function QCard({ q, index }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="question-card">
      <div style={{ display:'flex', gap:6, alignItems:'flex-start' }}>
        {/* Number */}
        <div className="item-number item-number--dot">{index+1}</div>
        <div style={{ flex:1 }}>
          <p className="question-text" style={{ marginBottom:8 }}>{q.question}</p>
          <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
            {q.difficulty && <DiffBadge d={q.difficulty} />}
            {q.frequency  && <FreqBadge f={q.frequency} />}
            {q.topic      && <TopicBadge t={q.topic} />}
            {q.trait      && <TopicBadge t={q.trait} />}
            {q.category   && <TopicBadge t={q.category} />}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div style={{ display:'flex', gap:8, marginTop:12, flexWrap:'wrap' }}>
        <button onClick={()=>setOpen(o=>!o)}
          className="btn btn-ghost" style={{ padding:'7px 12px', fontSize:'0.925rem' }}>
          {open ? <ChevronUp size={13}/> : <ChevronDown size={13}/>}
          {open ? 'Hide Answer' : 'View Model Answer'}
        </button>
        {q.leetcodeLink && (
          <a href={q.leetcodeLink} target="_blank" rel="noopener noreferrer" style={{ textDecoration:'none' }}>
            <button className="btn btn-secondary" style={{ padding:'7px 12px', fontSize:'0.925rem' }}>
              <Code2 size={14}/> LeetCode
            </button>
          </a>
        )}
        {open && <CopyBtn text={q.answer} />}
      </div>

      {/* Answer */}
      {open && (
        <div className="answer-text" style={{ marginTop:14, whiteSpace:'normal' }}>
          <div style={{ whiteSpace:'pre-wrap' }}>{q.answer}</div>
          {q.hint && (
            <div style={{ marginTop:12, paddingTop:12, borderTop:'1px solid var(--border)', color:'var(--text-secondary)' }}>
              <strong>Hint:</strong> {q.hint}
            </div>
          )}
          {q.tip && (
            <div style={{ marginTop:12, paddingTop:12, borderTop:'1px solid var(--border)', color:'var(--text-secondary)' }}>
              <strong>Tip:</strong> {q.tip}
            </div>
          )}
          {q.why && (
            <div style={{ marginTop:12, paddingTop:12, borderTop:'1px solid var(--border)', color:'var(--text-secondary)' }}>
              <strong>Why they ask:</strong> {q.why}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Aptitude MCQ Card
function AptCard({ q, index }) {
  const [sel, setSel]     = useState(null);
  const [shown, setShown] = useState(false);
  const correct = sel === q.answer;
  return (
    <div className="question-card">
      <div style={{ display:'flex', gap:8, alignItems:'flex-start', marginBottom:14 }}>
        <div className="item-number">Q{index+1}</div>
        <div style={{ flex:1 }}>
          <p className="question-text" style={{ marginBottom:8 }}>{q.question}</p>
          <TopicBadge t={q.category} />
        </div>
        <DiffBadge d={q.difficulty} />
      </div>

      {/* Options */}
      <div className="split-2" style={{ gap:8, marginBottom:14 }}>
        {(q.options||[]).map((opt, i) => {
          const letter = ['A','B','C','D'][i] || String.fromCharCode(65+i);
          const isChosen  = sel === opt;
          const isCorrect = shown && opt === q.answer;
          const isWrong   = shown && isChosen && !isCorrect;
          return (
            <button key={i} onClick={()=>!shown && setSel(opt)}
              className={`option-btn ${isCorrect ? 'correct' : isWrong ? 'wrong' : isChosen ? 'selected' : ''} ${shown ? 'locked' : ''}`}>
              <span style={{ fontWeight:600, flexShrink:0 }}>{letter}</span>
              {opt}
            </button>
          );
        })}
      </div>

      <div style={{ display:'flex', gap:8 }}>
        {!shown && sel && (
          <button onClick={()=>setShown(true)} className="btn btn-primary" style={{ padding:'7px 14px' }}>
            Check Answer ✓
          </button>
        )}
        {shown && q.solution && (
          <div className="answer-text" style={{ flex:1, marginTop:0 }}>
            <strong>Solution:</strong> {q.solution}
          </div>
        )}
        {!sel && !shown && (
          <button onClick={()=>setShown(true)} className="btn btn-ghost" style={{ padding:'7px 14px' }}>
            Skip & Show Answer
          </button>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// GENERIC QUESTION TAB (lazy-loads on first visit + unlimited Load More)
// ─────────────────────────────────────────────────────────────
function QuestionTab({ initial, company, role, category, CardComponent }) {
  const [questions, setQ] = useState(initial || []);
  const [batch, setBatch]       = useState(initial?.length > 0 ? 1 : 0);
  const [loading, setLoading]   = useState(false);
  const [search, setSearch]     = useState('');
  const didFetch = useRef(false);

  // Auto-fetch batch 1 if no initial questions provided
  useEffect(() => {
    if (!didFetch.current && questions.length === 0) {
      didFetch.current = true;
      loadBatch(1);
    }
  }, []);

  const loadBatch = async (batchNum) => {
    setLoading(true);
    try {
      const more = await fetchCategoryBatch(company, role, category, batchNum);
      if (Array.isArray(more) && more.length > 0) {
        setQ(prev => [...prev, ...more]);
        setBatch(batchNum);
      }
    } catch(e) { console.error('Load failed:', e); }
    setLoading(false);
  };

  const loadMore = () => loadBatch(batch + 1);

  const Card = CardComponent || QCard;
  const filtered = search ? questions.filter(q => q.question?.toLowerCase().includes(search.toLowerCase())) : questions;

  return (
    <div>
      {/* Search */}
      <div style={{ position:'relative', marginBottom:20 }}>
        <Search size={15} style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', color:'var(--text-muted)' }} />
        <input type="text" value={search} onChange={e=>setSearch(e.target.value)}
          placeholder="Search questions…"
          className="form-input" style={{ paddingLeft:38 }} />
      </div>

      {/* Loading state */}
      {loading && questions.length === 0 && (
        <div style={{ textAlign:'center', padding:'60px 20px' }}>
          <RefreshCw size={22} color="var(--primary)" style={{ display:'block', margin:'0 auto 14px', animation:'spin 1s linear infinite' }} />
          <div style={{ color:'var(--text-muted)', fontSize:'0.925rem' }}>Fetching questions from AI…</div>
        </div>
      )}

      {!loading && filtered.length === 0 && questions.length === 0 && (
        <div style={{ textAlign:'center', padding:'48px 20px', color:'var(--text-muted)' }}>
          No questions loaded — click Load More below
        </div>
      )}

      {filtered.length > 0 && filtered.map((q, i) => <Card key={i} q={q} index={i} />)}

      {!search && (
        <LoadMoreBtn onClick={loadMore} loading={loading && questions.length > 0} total={questions.length} batchNum={batch} />
      )}
    </div>
  );
}


// ─────────────────────────────────────────────────────────────
// OVERVIEW TAB
// ─────────────────────────────────────────────────────────────
function OverviewTab({ d, company, role }) {
  const [selectedTopic, setSelectedTopic] = useState(null);

  const stats = [
    { label:'Salary Range',   value: d.salaryRange,    icon:Wallet },
    { label:'Openings/Year',  value: d.openingsCount,  icon:ClipboardList },
    { label:'Remote Policy',  value: d.remotePolicy,   icon:Building2 },
  ].filter(s => s.value);

  // If a topic card was clicked, show the full learning page
  if (selectedTopic) {
    return (
      <TopicLearningPage
        topic={selectedTopic}
        onBack={() => setSelectedTopic(null)}
      />
    );
  }

  return (
    <div>
      {/* Overview text */}
      {d.overview && (
        <div style={{ marginBottom:24, color:'var(--text-secondary)', lineHeight:1.7 }}>
          {d.overview}
        </div>
      )}

      {/* Key stats */}
      {stats.length > 0 && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(160px,1fr))', gap:12, marginBottom:24 }}>
          {stats.map((s, i) => (
            <div key={i} style={{ padding:'16px 18px', background:'var(--surface)', borderRadius:10, border:'1px solid var(--border)' }}>
              <s.icon size={20} color="var(--text-muted)" style={{ display:'block', marginBottom:8 }} />
              <div style={{ fontWeight:600, fontSize:'1.05rem', color:'var(--text-primary)', marginBottom:4 }}>{s.value}</div>
              <div style={{ fontSize:'0.8rem', color:'var(--text-muted)' }}>{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Topics to prepare — clickable cards */}
      {d.topicsToPrepare?.length > 0 && (
        <div style={{ marginBottom:24 }}>
          <h3 style={{ fontSize:'1.125rem', fontWeight:600, color:'var(--text-primary)', marginBottom:6, display:'flex', alignItems:'center', gap:8 }}>
            <BookOpen size={18} color="var(--text-muted)" /> Topics to Prepare
          </h3>
          <div style={{ fontSize:'0.85rem', color:'var(--text-muted)', marginBottom:12 }}>
            Click any topic to learn with AI notes, resources &amp; quizzes
          </div>
          <div style={{ display:'grid', gap:10 }}>
            {d.topicsToPrepare.map((t, i) => {
              const impClass = { High:'badge-accent' }[t.importance] || '';
              // Build a topic object matching what TopicLearningPage expects
              const topicObj = {
                name: t.subject,
                importance: t.importance,
                reason: t.specificTopics?.join(' · '),
                prepTime: t.timeNeeded,
                topics: t.specificTopics || [],
              };
              return (
                <div
                  key={i}
                  onClick={() => setSelectedTopic(topicObj)}
                  className="card clickable-card"
                  style={{ padding:'14px 18px', display:'flex', justifyContent:'space-between', alignItems:'center' }}
                >
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontWeight:600, color:'var(--text-primary)', marginBottom:4 }}>{t.subject}</div>
                    <div style={{ fontSize:'0.85rem', color:'var(--text-muted)' }}>{t.specificTopics?.join(' · ')}</div>
                    <div style={{ marginTop:8, fontSize:'0.8rem', color:'var(--primary)', fontWeight:500 }}>
                      Start Learning →
                    </div>
                  </div>
                  <div style={{ textAlign:'right', flexShrink:0, marginLeft:12 }}>
                    <div style={{ marginBottom:4 }}><span className={`badge ${impClass}`}>{t.importance}</span></div>
                    <div style={{ fontSize:'0.8rem', color:'var(--text-muted)' }}>{t.timeNeeded}</div>
                    <div style={{ marginTop:6 }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2"><polyline points="9 18 15 12 9 6"/></svg>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Insider tips + Common mistakes */}
      <div className="grid-2" style={{ marginBottom:24 }}>
        {d.insiderTips?.length > 0 && (
          <div className="card">
            <h4 style={{ marginBottom:8, fontSize:'1rem', fontWeight:600, display:'flex', gap:8, alignItems:'center' }}><Lightbulb size={17} color="var(--text-muted)"/> Insider Tips</h4>
            {d.insiderTips.map((t, i) => <div key={i} style={{ fontSize:'0.925rem', color:'var(--text-secondary)', padding:'8px 0', borderBottom: i < d.insiderTips.length - 1 ? '1px solid var(--border)' : 'none' }}>{t}</div>)}
          </div>
        )}
        {d.commonMistakes?.length > 0 && (
          <div className="card">
            <h4 style={{ marginBottom:8, fontSize:'1rem', fontWeight:600, display:'flex', gap:8, alignItems:'center' }}><AlertTriangle size={17} color="var(--error)"/> Common Mistakes</h4>
            {d.commonMistakes.map((m, i) => <div key={i} style={{ fontSize:'0.925rem', color:'var(--text-secondary)', padding:'8px 0', borderBottom: i < d.commonMistakes.length - 1 ? '1px solid var(--border)' : 'none' }}><span style={{ color:'var(--error)' }}>✗</span> {m}</div>)}
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// INTERVIEW PROCESS TAB
// ─────────────────────────────────────────────────────────────
function ProcessTab({ d }) {
  return (
    <div>
      {d.interviewProcess?.overview && (
        <div style={{ marginBottom:24, color:'var(--text-secondary)', lineHeight:1.7 }}>
          {d.interviewProcess.overview}
        </div>
      )}
      {d.interviewProcess?.rounds?.map((round, i) => (
        <div key={i} style={{ display:'flex', gap:16, marginBottom:20 }}>
          {/* Step number */}
          <div style={{ display:'flex', flexDirection:'column', alignItems:'center', flexShrink:0 }}>
            <div style={{ width:32, height:32, borderRadius:'50%', background:'var(--primary-light)', color:'var(--primary)', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:600, fontSize:'0.925rem' }}>
              {round.roundNum}
            </div>
            {i < (d.interviewProcess.rounds.length - 1) && <div style={{ width:1, flex:1, background:'var(--border-strong)', marginTop:8 }} />}
          </div>
          {/* Content */}
          <div className="card" style={{ flex:1, minWidth:0 }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:10, flexWrap:'wrap', gap:8 }}>
              <div>
                <div style={{ fontWeight:600, fontSize:'0.97rem', color:'var(--text-primary)', marginBottom:6 }}>{round.name}</div>
                <div style={{ display:'flex', gap:'6px 10px', flexWrap:'wrap', alignItems:'center' }}>
                  {round.duration && <span style={{ fontSize:'0.8rem', color:'var(--text-secondary)', display:'flex', alignItems:'center', gap:4 }}><Clock size={11}/> {round.duration}</span>}
                  {round.platform && <span className="badge">{round.platform}</span>}
                  {round.difficulty && <DiffBadge d={round.difficulty} />}
                </div>
              </div>
            </div>
            <p style={{ fontSize:'0.9rem', color:'var(--text-secondary)', lineHeight:1.7, marginBottom:10 }}>{round.description}</p>
            {round.whatToExpect?.length > 0 && (
              <div style={{ marginBottom:8 }}>
                {round.whatToExpect.map((e, j) => <div key={j} style={{ fontSize:'0.9rem', color:'var(--text-secondary)', display:'flex', gap:6, marginBottom:5 }}><span style={{ color:'var(--text-muted)' }}>→</span> {e}</div>)}
              </div>
            )}
            {round.tips?.map((t, j) => <div key={j} style={{ fontSize:'0.85rem', color:'var(--text-secondary)', display:'flex', gap:7, marginBottom:4 }}><Lightbulb size={15} color="var(--text-muted)" style={{ flexShrink:0, marginTop:3 }}/> <span>{t}</span></div>)}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// ROADMAP TAB
// ─────────────────────────────────────────────────────────────
function RoadmapTab({ d, role }) {
  const { setSection } = useApp();
  return (
    <div>
      {/* This used to regenerate its own thin, throwaway roadmap here — duplicating (and
          worse than) the real Prep Roadmap section. It now just points there instead. */}
      <div className="card" style={{ marginBottom:24, display:'flex', alignItems:'center', gap:16, flexWrap:'wrap' }}>
        <TrendingUp size={20} color="var(--text-muted)" style={{ flexShrink:0 }} />
        <div style={{ flex:1, minWidth:200 }}>
          <div style={{ fontWeight:600, color:'var(--text-primary)', fontSize:'0.92rem', marginBottom:4 }}>Full 12-Week Prep Roadmap</div>
          <div style={{ fontSize:'0.9rem', color:'var(--text-secondary)', lineHeight:1.6 }}>
            A real week-by-week plan — programming basics, DSA, CS subjects, projects, resume, and interview prep — with progress tracking.
          </div>
        </div>
        <button onClick={() => setSection('roadmap')}
          className="btn btn-primary">
          Open Roadmap <ArrowLeft size={14} style={{ transform:'rotate(180deg)' }} />
        </button>
      </div>

      {d.skillsToHighlight?.length > 0 && (
        <div style={{ marginBottom:20 }}>
          <div style={{ fontWeight:600, marginBottom:10 }}>Skills to highlight on your resume for {role}:</div>
          <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
            {d.skillsToHighlight.map(sk => <span key={sk} className="badge">{sk}</span>)}
          </div>
        </div>
      )}
      {d.resumeTips?.length > 0 && (
        <div className="card">
          <h4 style={{ marginBottom:12, fontSize:'1rem', fontWeight:600 }}>Resume Tips for This Role</h4>
          {d.resumeTips.map((t, i) => <div key={i} style={{ fontSize:'0.9rem', color:'var(--text-secondary)', display:'flex', gap:8, marginBottom:8 }}><span style={{ color:'var(--text-muted)' }}>→</span> {t}</div>)}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// RESOURCES TAB
// ─────────────────────────────────────────────────────────────
function ResourcesTab() {
  const { setSection } = useApp();
  // This used to ask the AI to invent resource URLs — including YouTube "search" links
  // that never opened the actual video, and guessed GeeksforGeeks/Glassdoor URLs that
  // often 404'd. It now points to the site's real, hand-verified resource sections
  // instead of generating a fresh, unreliable list every time.
  const cards = [
    { id: 'videos',    icon: Youtube, title: 'Curated Video Playlists', desc: '18 hand-verified real YouTube playlists — DSA, CS core, languages, system design, and more.' },
    { id: 'resources', icon: BookOpen, title: 'Websites, Courses & Repos', desc: 'Practice platforms, courses, and GitHub repos for this company\'s prep.' },
  ];
  return (
    <div>
      {cards.map(c => (
        <button key={c.id} onClick={() => setSection(c.id)}
          className="card clickable-card"
          style={{ width:'100%', textAlign:'left', display:'flex', alignItems:'center', gap:16, marginBottom:12 }}>
          <c.icon size={20} color="var(--text-muted)" style={{ flexShrink:0 }} />
          <div style={{ flex:1 }}>
            <div style={{ fontWeight:600, color:'var(--text-primary)', fontSize:'0.92rem', marginBottom:4 }}>{c.title}</div>
            <div style={{ fontSize:'0.9rem', color:'var(--text-secondary)', lineHeight:1.6 }}>{c.desc}</div>
          </div>
          <ExternalLink size={16} color="var(--text-muted)" />
        </button>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// ROLE DETAIL PAGE (the big redesigned page)
// ─────────────────────────────────────────────────────────────
function RoleDetailPage({ company, role, onBack }) {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const tabBarRef = useRef(null);

  const load = () => {
    setLoading(true); setError(null);
    fetchRoleDetail(company, role)
      .then(d  => { setData(d); setLoading(false); })
      .catch(e => { setError(e.message); setLoading(false); });
  };

  useEffect(() => { load(); }, [company, role]);

  // Scroll active tab into view
  useEffect(() => {
    if (tabBarRef.current) {
      const active = tabBarRef.current.querySelector('[data-active="true"]');
      if (active) active.scrollIntoView({ block:'nearest', inline:'center', behavior:'smooth' });
    }
  }, [activeTab]);

  if (loading) return (
    <div>
      <button onClick={onBack} className="btn btn-secondary" style={{ marginBottom:24 }}>
        <ArrowLeft size={16}/> Back to Roles
      </button>
      <LoadingSection title={`${role} at ${company}`} subtitle="Generating role overview, interview process, and prep guide…" />
    </div>
  );

  if (error) return (
    <div style={{ textAlign:'center', padding:'80px 20px' }}>
      <button onClick={onBack} className="btn btn-secondary" style={{ margin:'0 auto 32px' }}>
        <ArrowLeft size={16}/> Back to Roles
      </button>
      <AlertTriangle size={28} color="var(--error)" style={{ marginBottom:12 }} />
      <div style={{ color:'var(--error)', fontWeight:600, marginBottom:8 }}>Failed to load</div>
      <div style={{ color:'var(--text-muted)', fontSize:'0.9rem', marginBottom:24 }}>{error}</div>
      <button onClick={load} className="btn btn-primary">Retry</button>
    </div>
  );

  const d = data;
  // Each question tab (Technical/DSA/HR/Behavioral/System Design/Role-Specific/Aptitude)
  // fetches its own questions on first view via fetchCategoryBatch — kept as separate,
  // smaller requests rather than one giant call, so none of them risk truncation.
  const QUESTION_CATEGORIES = ['technical', 'dsa', 'hr', 'behavioral', 'systemDesign', 'roleSpecific', 'aptitude'];

  return (
    <div style={{ maxWidth:900, margin:'0 auto' }}>

      {/* ── BACK BUTTON ── */}
      <button onClick={onBack} className="btn btn-secondary" style={{ marginBottom:24 }}>
        <ArrowLeft size={16}/> Back to Roles
      </button>

      {/* ── ROLE HERO BANNER ── */}
      <div className="card" style={{ padding:24, marginBottom:28 }}>

        <div style={{ display:'flex', gap:16, alignItems:'flex-start' }}>
          {/* Icon */}
          <div className="section-icon" style={{ marginBottom:0, flexShrink:0 }}>
            <Briefcase size={22} />
          </div>
          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ fontSize:'0.925rem', color:'var(--text-secondary)', marginBottom:2 }}>{company}</div>
            <h1 style={{ fontSize:'1.75rem', fontWeight:600, margin:'0 0 10px', lineHeight:1.25 }}>{role}</h1>
            <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
              {d.salaryRange && <span className="badge badge-accent">{d.salaryRange}</span>}
              {d.remotePolicy && <span className="badge">{d.remotePolicy}</span>}
            </div>
          </div>
          <button onClick={load} title="Refresh" className="btn btn-ghost" style={{ padding:8, flexShrink:0 }}>
            <RefreshCw size={16}/>
          </button>
        </div>

        {/* Mini stat row */}
        <div style={{ display:'flex', gap:'16px 32px', marginTop:24, paddingTop:20, borderTop:'1px solid var(--border)', flexWrap:'wrap' }}>
          {[
            { label:'Question Categories', value:`${QUESTION_CATEGORIES.length}` },
            { label:'Interview Rounds', value: d.interviewProcess?.totalRounds ? `${d.interviewProcess.totalRounds} rounds` : 'Multi-round' },
            { label:'Prep Time Needed', value:'8-12 weeks' },
            { label:'Difficulty', value: d.openingsCount ? 'Competitive' : 'Moderate' },
          ].map((s,i) => (
            <div key={i}>
              <div style={{ fontSize:'1.05rem', fontWeight:600, color:'var(--text-primary)' }}>{s.value}</div>
              <div style={{ fontSize:'0.8rem', color:'var(--text-muted)' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── TAB BAR ── */}
      <div ref={tabBarRef} className="tab-bar" style={{ overflowX:'auto', flexWrap:'nowrap' }}>
        {TABS.map(t => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button key={t.id} data-active={active} onClick={()=>setActiveTab(t.id)}
              className={`tab-btn ${active ? 'active' : ''}`} style={{ flexShrink:0 }}>
              <Icon size={16}/> {t.label}
            </button>
          );
        })}
      </div>

      {/* ── TAB CONTENT ── */}
      {activeTab === 'overview'     && <OverviewTab d={d} company={company} role={role} />}
      {activeTab === 'process'      && <ProcessTab d={d} />}
      {activeTab === 'roadmap'      && <RoadmapTab d={d} role={role} />}
      {activeTab === 'resources'    && <ResourcesTab />}

      {activeTab === 'technical'    && (
        <QuestionTab key="technical"   company={company} role={role} category="technical" />
      )}
      {activeTab === 'dsa'          && (
        <QuestionTab key="dsa"         company={company} role={role} category="dsa" />
      )}
      {activeTab === 'hr'           && (
        <QuestionTab key="hr"          company={company} role={role} category="hr" />
      )}
      {activeTab === 'behavioral'   && (
        <QuestionTab key="behavioral"  company={company} role={role} category="behavioral" />
      )}
      {activeTab === 'systemDesign' && (
        <QuestionTab key="systemDesign" company={company} role={role} category="systemDesign" />
      )}
      {activeTab === 'roleSpecific' && (
        <QuestionTab key="roleSpecific" company={company} role={role} category="roleSpecific" />
      )}
      {activeTab === 'aptitude'     && (
        <QuestionTab key="aptitude"    company={company} role={role} category="aptitude" CardComponent={AptCard} />
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// ROLE CARD (list view)
// ─────────────────────────────────────────────────────────────
function RoleCard({ role, onClick }) {
  return (
    <div onClick={onClick}
      className="card clickable-card">

      <div style={{ display:'flex', flexWrap:'wrap', justifyContent:'space-between', alignItems:'flex-start', gap:'0 16px', marginBottom:12 }}>
        <div style={{ flex:'1 1 240px' }}>
          <div style={{ display:'flex', gap:8, alignItems:'center', marginBottom:8, flexWrap:'wrap' }}>
            <span className="badge">{role.department}</span>
            {role.difficulty && (
              <span className={`badge ${role.difficulty==='High' ? 'badge-high' : 'badge-medium'}`}>
                {role.difficulty} Competition
              </span>
            )}
          </div>
          <h3 style={{ fontWeight:600, fontSize:'1.0625rem', color:'var(--text-primary)', marginBottom:6 }}>{role.title}</h3>
          <p style={{ fontSize:'0.9rem', color:'var(--text-muted)', lineHeight:1.6, marginBottom:12 }}>{role.description}</p>
        </div>
        <div style={{ flexShrink:0 }}>
          <div style={{ fontWeight:600, fontSize:'1.05rem', color:'var(--primary)' }}>{role.avgCTC}</div>
          <div style={{ fontSize:'0.8rem', color:'var(--text-muted)' }}>Avg Package</div>
        </div>
      </div>

      <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginBottom:14 }}>
        {role.skills?.slice(0,5).map(sk => <span key={sk} className="badge">{sk}</span>)}
        {role.skills?.length > 5 && <span className="badge">+{role.skills.length-5} more</span>}
      </div>

      <div style={{ display:'flex', flexWrap:'wrap', gap:'8px 16px', justifyContent:'space-between', alignItems:'center' }}>
        <div style={{ display:'flex', flexWrap:'wrap', gap:'4px 14px', fontSize:'0.85rem', color:'var(--text-muted)' }}>
          {role.remotePolicy && <span>{role.remotePolicy}</span>}
          {role.openings     && <span>{role.openings} Openings</span>}
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:6, color:'var(--primary)', fontSize:'0.925rem', fontWeight:500 }}>
          Start Prep <ArrowRight size={15} />
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// ROLE LIST
// ─────────────────────────────────────────────────────────────
function RoleList({ data, company, onSelect }) {
  const [search, setSearch] = useState('');
  const roles = data.roles || [];
  const filtered = search ? roles.filter(r => r.title?.toLowerCase().includes(search.toLowerCase()) || r.department?.toLowerCase().includes(search.toLowerCase())) : roles;

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom:28 }}>
        <div style={{ fontSize:'0.925rem', color:'var(--text-secondary)', marginBottom:4 }}>{company}</div>
        <h1 style={{ fontSize:'1.75rem', fontWeight:600, color:'var(--text-primary)', marginBottom:8 }}>Choose a Role to Prepare</h1>
        <p style={{ color:'var(--text-muted)', fontSize:'0.925rem', lineHeight:1.7 }}>
          Select any role to get <strong style={{ color:'var(--text-secondary)' }}>100+ questions, mock tests, aptitude practice, roadmap</strong> and everything tailored specifically for that role at {company}.
        </p>
      </div>

      {/* Overview */}
      {data.overview && (
        <div className="callout" style={{ marginBottom:24 }}>
          {data.overview}
        </div>
      )}

      {/* Search */}
      <div style={{ position:'relative', marginBottom:20 }}>
        <Search size={15} style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', color:'var(--text-muted)' }} />
        <input type="text" value={search} onChange={e=>setSearch(e.target.value)}
          placeholder={`Search roles at ${company}…`}
          className="form-input" style={{ paddingLeft:38 }} />
      </div>

      {/* Role grid */}
      <div style={{ display:'grid', gap:14 }}>
        {filtered.map((r, i) => (
          <RoleCard key={i} role={r} onClick={() => onSelect(r.title)} />
        ))}
        {filtered.length === 0 && (
          <div style={{ textAlign:'center', padding:'48px', color:'var(--text-muted)' }}>No roles found for "{search}"</div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// MAIN EXPORT
// ─────────────────────────────────────────────────────────────
export default function RoleGuide() {
  const { state } = useApp();
  const s = state.sectionData['roles'];
  const [selectedRole, setSelectedRole] = useState(null);

  if (!s?.data && !s?.loading) return null;
  if (s?.loading) return <LoadingSection title="Roles" subtitle="Loading available roles at this company…" />;
  if (s?.error) return (
    <div style={{ textAlign:'center', padding:'60px 20px', color:'var(--text-muted)' }}>
      <AlertTriangle size={28} color="var(--error)" style={{ marginBottom:12 }} />
      <div style={{ color:'var(--error)', marginBottom:8 }}>Failed to load roles</div>
      <div style={{ fontSize:'0.9rem' }}>{s.error}</div>
    </div>
  );

  if (selectedRole) {
    return <RoleDetailPage company={state.company} role={selectedRole} onBack={() => setSelectedRole(null)} />;
  }

  return <RoleList data={s.data || {}} company={state.company} onSelect={setSelectedRole} />;
}
