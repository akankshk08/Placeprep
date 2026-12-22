import React, { useState, useEffect, useCallback } from 'react';
import {
  ArrowLeft, BookOpen, Brain, Play, CheckCircle, Clock,
  ChevronDown, ChevronUp, ExternalLink, Youtube, FileText,
  Github, Zap, Globe, Star, RefreshCw, CheckCheck,
  Trophy, AlertCircle, RotateCcw, Target, Loader2,
  XCircle, Edit3
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  fetchSubtopics,
  fetchSubtopicResources,
  fetchSubtopicQuiz,
} from '../../api/topicLearning';

// ── Progress storage helpers ───────────────────────────────────
const STORAGE_KEY = 'pp_topic_progress';

function loadProgress() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch { return {}; }
}
function saveProgress(data) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch {}
}
function getCompletedSubtopics(company, topicName) {
  const p = loadProgress();
  return p?.[company]?.[topicName] || [];
}
function markSubtopicComplete(company, topicName, subtopicName) {
  const p = loadProgress();
  if (!p[company]) p[company] = {};
  if (!p[company][topicName]) p[company][topicName] = [];
  if (!p[company][topicName].includes(subtopicName)) {
    p[company][topicName].push(subtopicName);
    saveProgress(p);
  }
}

// ── Importance badge color ─────────────────────────────────────
function ImpBadge({ imp }) {
  return (
    <span className={`badge ${imp === 'High' ? 'badge-accent' : ''}`}>
      {imp}
    </span>
  );
}

// ── Small spinner ─────────────────────────────────────────────
function Spinner({ size = 16, color = 'var(--accent)' }) {
  return <Loader2 size={size} color={color} style={{ animation: 'spin 0.8s linear infinite' }} />;
}

// ── Resource Panel ─────────────────────────────────────────────
function ResourcePanel({ company, topic, subtopic }) {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState(null);

  useEffect(() => {
    setLoading(true); setError(null);
    fetchSubtopicResources(company, topic, subtopic)
      .then(d => { setData(d); setLoading(false); })
      .catch(e => { setError(e.message); setLoading(false); });
  }, [company, topic, subtopic]);

  if (loading) return (
    <div style={{ padding: 32, textAlign: 'center' }}>
      <Spinner size={24} /> <div style={{ marginTop: 12, color: 'var(--text-muted)', fontSize: '0.9rem' }}>Fetching best resources…</div>
    </div>
  );
  if (error) return (
    <div style={{ padding: 20, color: 'var(--red)', fontSize: '0.9rem' }}>
      <AlertCircle size={16} style={{ display: 'inline', marginRight: 6 }} /> {error}
    </div>
  );
  if (!data) return null;

  const sections = [
    { key: 'officialDocs',     label: 'Official Documentation', icon: FileText },
    { key: 'youtubeVideos',    label: 'YouTube Tutorials',      icon: Youtube },
    { key: 'articles',         label: 'Best Articles',          icon: BookOpen },
    { key: 'githubRepos',      label: 'GitHub Repositories',    icon: Github },
    { key: 'cheatSheets',      label: 'Cheat Sheets',           icon: Zap },
    { key: 'interactiveSites', label: 'Interactive Practice',   icon: Globe },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {sections.map(({ key, label, icon: Icon }) => {
        const items = data[key] || [];
        if (!items.length) return null;
        return (
          <div key={key}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <Icon size={17} color="var(--text-muted)" />
              <span style={{ fontWeight: 600, fontSize: '1rem' }}>{label}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {items.map((item, i) => (
                <a key={i} href={item.url} target="_blank" rel="noopener noreferrer"
                  style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '12px 0',
                    borderBottom: '1px solid var(--border)', textDecoration: 'none' }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)', marginBottom: 3 }}>
                      {item.title}
                      {item.channel && <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}> · {item.channel}</span>}
                      {item.source && <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}> · {item.source}</span>}
                      {item.stars && <span style={{ color: 'var(--text-muted)', fontWeight: 400, fontSize: '0.9rem' }}> ★ {item.stars}</span>}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>{item.description}</div>
                    {item.duration && <div style={{ marginTop: 4, fontSize: '0.8rem', color: 'var(--text-muted)' }}><Clock size={13} style={{ display: 'inline', marginRight: 3 }} />{item.duration}</div>}
                  </div>
                  <ExternalLink size={13} color="var(--text-muted)" style={{ flexShrink: 0, marginTop: 2 }} />
                </a>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Quiz Panel ────────────────────────────────────────────────
function QuizPanel({ company, topic, subtopic, onComplete }) {
  const [quiz, setQuiz]         = useState(null);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState(null);
  const [answers, setAnswers]   = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore]       = useState(null);

  useEffect(() => {
    setLoading(true); setError(null);
    fetchSubtopicQuiz(company, topic, subtopic)
      .then(d => { setQuiz(d); setLoading(false); })
      .catch(e => { setError(e.message); setLoading(false); });
  }, [company, topic, subtopic]);

  const handleAnswer = (qId, val) => {
    if (submitted) return;
    setAnswers(prev => ({ ...prev, [qId]: val }));
  };

  const handleSubmit = () => {
    if (!quiz) return;
    let correct = 0;
    quiz.questions.forEach(q => {
      const ans = answers[q.id];
      if (q.type === 'mcq' || q.type === 'scenario') {
        if (ans === q.correct) correct++;
      } else if (q.type === 'truefalse') {
        if (ans === q.correct) correct++;
      } else if (q.type === 'fillinblank') {
        if (ans?.toLowerCase().trim() === q.correct?.toLowerCase().trim()) correct++;
      } else if (q.type === 'interview') {
        correct++; // self-assessed — always give credit
      }
    });
    setScore(correct);
    setSubmitted(true);
    if (correct >= Math.floor(quiz.questions.length * 0.6)) {
      onComplete();
    }
  };

  const resetQuiz = () => { setAnswers({}); setSubmitted(false); setScore(null); };

  if (loading) return (
    <div style={{ padding: 32, textAlign: 'center' }}>
      <Spinner size={24} />
      <div style={{ marginTop: 12, color: 'var(--text-muted)', fontSize: '0.9rem' }}>Generating quiz questions…</div>
    </div>
  );
  if (error) return <div style={{ padding: 20, color: 'var(--red)', fontSize: '0.9rem' }}><AlertCircle size={16} style={{ display: 'inline', marginRight: 6 }} />{error}</div>;
  if (!quiz) return null;

  const total = quiz.questions.length;
  const pct = submitted ? Math.round((score / total) * 100) : 0;
  const passed = submitted && score >= Math.floor(total * 0.6);

  return (
    <div>
      {/* Score result */}
      {submitted && (
        <div style={{ marginBottom: 24, padding: 24, borderRadius: 10,
          background: passed ? 'var(--primary-light)' : 'var(--error-light)',
          border: `1px solid ${passed ? 'var(--primary-border)' : 'var(--error-border)'}`,
          textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', fontWeight: 600, color: passed ? 'var(--green)' : 'var(--red)', marginBottom: 6 }}>
            {score}/{total}
          </div>
          <div style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 4, color: 'var(--text-primary)' }}>
            {passed ? 'Well Done! Subtopic Marked Complete' : 'Keep Practicing'}
          </div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 16 }}>
            Score: {pct}% &nbsp;·&nbsp; {passed ? `Need ≥60% to pass — you made it!` : `Need ≥60% to pass — retry below`}
          </div>
          {!passed && (
            <button onClick={resetQuiz} className="btn btn-secondary">
              <RotateCcw size={14} /> Retry Quiz
            </button>
          )}
        </div>
      )}

      {/* Questions */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {quiz.questions.map((q, qi) => {
          const userAns = answers[q.id];
          const isCorrect = submitted && (() => {
            if (q.type === 'mcq' || q.type === 'scenario') return userAns === q.correct;
            if (q.type === 'truefalse') return userAns === q.correct;
            if (q.type === 'fillinblank') return userAns?.toLowerCase().trim() === q.correct?.toLowerCase().trim();
            if (q.type === 'interview') return true;
            return false;
          })();

          const typeBadge = {
            mcq: { label: 'MCQ' },
            truefalse: { label: 'True / False' },
            fillinblank: { label: 'Fill in Blank' },
            scenario: { label: 'Scenario' },
            interview: { label: 'Interview' },
          }[q.type] || { label: q.type };

          const borderColor = submitted
            ? (isCorrect ? 'var(--primary-border)' : 'var(--error-border)')
            : 'var(--border-card)';

          return (
            <div key={q.id} style={{ padding: '18px 20px', background: 'var(--surface)',
              borderRadius: 8, border: `1px solid ${borderColor}` }}>
              {/* Header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <span className="badge">
                  {typeBadge.label}
                </span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Q{qi + 1}</span>
                {submitted && (
                  isCorrect
                    ? <CheckCircle size={14} color="var(--green)" />
                    : q.type !== 'interview' ? <XCircle size={14} color="var(--red)" /> : <CheckCircle size={14} color="var(--green)" />
                )}
              </div>

              <div style={{ fontSize: '0.925rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 14 }}>
                {q.question}
              </div>

              {/* MCQ / Scenario options */}
              {(q.type === 'mcq' || q.type === 'scenario') && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {q.options.map((opt, oi) => {
                    const selected = userAns === oi;
                    const isRight = submitted && oi === q.correct;
                    const isWrong = submitted && selected && oi !== q.correct;
                    return (
                      <button key={oi} onClick={() => handleAnswer(q.id, oi)}
                        disabled={submitted}
                        className={`option-btn ${isRight ? 'correct' : isWrong ? 'wrong' : selected ? 'selected' : ''} ${submitted ? 'locked' : ''}`}>
                        <span style={{ fontWeight: 600, marginRight: 8 }}>{String.fromCharCode(65 + oi)}.</span>
                        {opt}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* True/False */}
              {q.type === 'truefalse' && (
                <div style={{ display: 'flex', gap: 10 }}>
                  {[true, false].map(val => {
                    const selected = userAns === val;
                    const isRight = submitted && val === q.correct;
                    const isWrong = submitted && selected && val !== q.correct;
                    return (
                      <button key={String(val)} onClick={() => handleAnswer(q.id, val)}
                        disabled={submitted}
                        className={`option-btn ${isRight ? 'correct' : isWrong ? 'wrong' : selected ? 'selected' : ''} ${submitted ? 'locked' : ''}`}
                        style={{ flex: 1, justifyContent: 'center' }}>
                        {val ? '✓ True' : '✗ False'}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Fill in the blank */}
              {q.type === 'fillinblank' && (
                <div>
                  <input type="text"
                    value={userAns || ''}
                    onChange={e => handleAnswer(q.id, e.target.value)}
                    disabled={submitted}
                    placeholder="Type your answer…"
                    className="form-input"
                    style={{ borderColor: submitted ? (isCorrect ? 'var(--success)' : 'var(--error)') : undefined, fontFamily: 'JetBrains Mono, monospace' }}
                  />
                  {submitted && !isCorrect && (
                    <div style={{ marginTop: 6, fontSize: '0.85rem', color: 'var(--green)' }}>
                      Correct answer: <strong>{q.correct}</strong>
                    </div>
                  )}
                </div>
              )}

              {/* Interview style */}
              {q.type === 'interview' && (
                <div>
                  <textarea
                    value={userAns || ''}
                    onChange={e => handleAnswer(q.id, e.target.value)}
                    disabled={submitted}
                    placeholder="Write your answer here…"
                    rows={3}
                    className="form-input"
                    style={{ height: 'auto', resize: 'vertical', lineHeight: 1.6 }}
                  />
                  {submitted && (
                    <div style={{ marginTop: 8, padding: '12px 14px', borderRadius: 6, background: 'var(--surface-secondary)' }}>
                      <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 4 }}>Model Answer:</div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{q.correct}</div>
                      {q.keyPoints && (
                        <ul style={{ marginTop: 6, paddingLeft: 16, fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.7 }}>
                          {q.keyPoints.map((kp, i) => <li key={i}>{kp}</li>)}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Explanation after submit */}
              {submitted && q.explanation && q.type !== 'interview' && (
                <div style={{ marginTop: 12, padding: '10px 14px', borderRadius: 6,
                  background: 'var(--surface-secondary)',
                  fontSize: '0.925rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  <strong style={{ color: isCorrect ? 'var(--green)' : 'var(--red)' }}>
                    {isCorrect ? '✓ Correct! ' : '✗ Incorrect. '}
                  </strong>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Submit button */}
      {!submitted && (
        <div style={{ marginTop: 24, textAlign: 'center' }}>
          <button onClick={handleSubmit}
            disabled={Object.keys(answers).length < Math.floor(total * 0.5)}
            className="btn btn-primary"
            style={{ padding: '11px 24px',
              opacity: Object.keys(answers).length < Math.floor(total * 0.5) ? 0.5 : 1 }}>
            <CheckCheck size={16} />
            Submit Quiz
          </button>
          <div style={{ marginTop: 8, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Answer at least {Math.floor(total * 0.5)} questions before submitting
          </div>
        </div>
      )}
    </div>
  );
}

// ── Single Subtopic Card ───────────────────────────────────────
function SubtopicCard({ company, topic, subtopic, isCompleted, onComplete }) {
  const { openAILearnTopic } = useApp();
  const [expanded, setExpanded] = useState(false);
  const [activePanel, setActivePanel] = useState(null); // null | 'resources' | 'quiz'

  const handleComplete = useCallback(() => {
    markSubtopicComplete(company, topic, subtopic.name);
    onComplete(subtopic.name);
  }, [company, topic, subtopic.name, onComplete]);

  return (
    <div style={{
      borderRadius: 8,
      border: `1px solid ${isCompleted ? 'var(--primary-border)' : 'var(--border)'}`,
      background: 'var(--surface)',
      overflow: 'hidden',
      marginBottom: 10,
    }}>
      {/* Header row — click to expand */}
      <button
        onClick={() => setExpanded(v => !v)}
        style={{ width: '100%', padding: '14px 18px', display: 'flex', flexWrap: 'wrap', alignItems: 'center',
          justifyContent: 'space-between', gap: '8px 12px', background: 'transparent', border: 'none',
          cursor: 'pointer', textAlign: 'left' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: '1 1 220px', minWidth: 0 }}>
          {isCompleted
            ? <CheckCircle size={18} color="var(--green)" style={{ flexShrink: 0 }} />
            : <div style={{ width: 18, height: 18, borderRadius: '50%', border: '1.5px solid var(--control-border)', flexShrink: 0 }} />
          }
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 600, fontSize: '0.925rem', color: 'var(--text-primary)' }}>
              {subtopic.name}
            </div>
            {subtopic.description && (
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: 2 }}>
                {subtopic.description}
              </div>
            )}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          {subtopic.importance && <ImpBadge imp={subtopic.importance} />}
          {subtopic.estimatedTime && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              <Clock size={11} /> {subtopic.estimatedTime}
            </span>
          )}
          {expanded ? <ChevronUp size={16} color="var(--text-muted)" /> : <ChevronDown size={16} color="var(--text-muted)" />}
        </div>
      </button>

      {/* Expanded content */}
      {expanded && (
        <div style={{ borderTop: '1px solid var(--border-card)', padding: '16px 18px' }}>

          {/* Action buttons */}
          {activePanel === null && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 4 }}>
              <button onClick={() => setActivePanel('resources')} className="btn btn-primary">
                <Globe size={15} /> Learn from Resources
              </button>
              <button onClick={() => openAILearnTopic(subtopic.name)}
                title="Opens a full deep-dive lesson in AI Learning Hub" className="btn btn-secondary">
                <Brain size={15} /> Deep Dive in AI Learning Hub
              </button>
              {isCompleted && (
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 4px',
                  color: 'var(--success)', fontSize: '0.925rem', fontWeight: 500 }}>
                  <CheckCheck size={14} /> Completed
                </span>
              )}
            </div>
          )}

          {/* Back button when panel is open */}
          {activePanel !== null && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
              <button onClick={() => setActivePanel(null)} className="btn btn-ghost" style={{ padding: '6px 10px' }}>
                <ArrowLeft size={13} /> Back
              </button>
              <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                {activePanel === 'resources' && 'Learning Resources'}
                {activePanel === 'quiz'      && 'Quiz'}
              </span>

              {/* Switch to quiz */}
              {activePanel === 'resources' && (
                <button onClick={() => setActivePanel('quiz')} className="btn btn-secondary" style={{ marginLeft: 'auto', padding: '7px 12px' }}>
                  <Play size={12} /> Test Your Understanding
                </button>
              )}
            </div>
          )}

          {activePanel === 'quiz' && !isCompleted && (
            <div className="callout" style={{ marginBottom: 16 }}>
              Would you like to test your understanding of <strong>{subtopic.name}</strong>?
              Score ≥60% to mark this subtopic as complete.
            </div>
          )}

          {/* Panels */}
          {activePanel === 'resources' && <ResourcePanel company={company} topic={topic} subtopic={subtopic.name} />}
          {activePanel === 'quiz'      && <QuizPanel     company={company} topic={topic} subtopic={subtopic.name} onComplete={handleComplete} />}
        </div>
      )}
    </div>
  );
}

// ── Main Topic Learning Page ───────────────────────────────────
export default function TopicLearningPage({ topic, onBack }) {
  const { state } = useApp();
  const company = state.company;

  const [subtopics, setSubtopics]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(null);
  const [completed, setCompleted]   = useState(() => getCompletedSubtopics(company, topic.name));

  useEffect(() => {
    setLoading(true); setError(null);
    fetchSubtopics(company, topic.name)
      .then(data => {
        const arr = Array.isArray(data) ? data : (data?.subtopics || []);
        setSubtopics(arr);
        setLoading(false);
      })
      .catch(e => { setError(e.message); setLoading(false); });
  }, [company, topic.name]);

  const handleComplete = useCallback((subtopicName) => {
    setCompleted(prev => prev.includes(subtopicName) ? prev : [...prev, subtopicName]);
  }, []);

  const pct = subtopics.length > 0 ? Math.round((completed.length / subtopics.length) * 100) : 0;
  const impColor2 = { High: 'badge-accent', Medium: 'badge-neutral', Low: 'badge-neutral' };

  return (
    <div>
      {/* Back button */}
      <button onClick={onBack} className="btn btn-secondary" style={{ marginBottom: 24 }}>
        <ArrowLeft size={15} /> Back to Subjects
      </button>

      {/* Topic header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
        gap: 16, flexWrap: 'wrap', marginBottom: 24 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <BookOpen size={22} color="var(--primary)" style={{ flexShrink: 0 }} />
            <div>
              <h2 style={{ fontSize: '1.75rem', fontWeight: 600, lineHeight: 1.25 }}>{topic.name}</h2>
              {topic.importance && (
                <span className={`badge ${impColor2[topic.importance] || 'badge-neutral'}`} style={{ marginTop: 2 }}>{topic.importance}</span>
              )}
            </div>
          </div>
          {topic.reason && <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', maxWidth: 600 }}>{topic.reason}</p>}
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--primary)' }}>{pct}%</div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{completed.length}/{subtopics.length} completed</div>
        </div>
      </div>

      {/* Progress bar */}
      {subtopics.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <div className="progress-bar" style={{ height: 6 }}>
            <div className="progress-fill" style={{ width: `${pct}%` }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            <span>{completed.length} Completed</span>
            <span>{subtopics.length - completed.length} Remaining</span>
          </div>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div style={{ padding: 48, textAlign: 'center' }}>
          <Spinner size={28} />
          <div style={{ marginTop: 14, color: 'var(--text-muted)', fontSize: '0.925rem' }}>
            Loading subtopics for {topic.name}…
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div style={{ padding: 24, borderRadius: 10, background: 'var(--error-light)',
          border: '1px solid var(--error-border)', textAlign: 'center' }}>
          <AlertCircle size={24} color="var(--red)" style={{ marginBottom: 10 }} />
          <div style={{ color: 'var(--red)', fontWeight: 600, marginBottom: 6 }}>Failed to load subtopics</div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{error}</div>
        </div>
      )}

      {/* Subtopic list */}
      {!loading && !error && (
        <div>
          <div style={{ marginBottom: 14, fontSize: '0.9rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Target size={13} /> Click any subtopic to expand learning options
          </div>
          {subtopics.map((sub, i) => (
            <SubtopicCard
              key={i}
              company={company}
              topic={topic.name}
              subtopic={sub}
              isCompleted={completed.includes(sub.name)}
              onComplete={handleComplete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
