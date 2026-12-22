// ============================================================
// AI Learning Hub — deep, structured lessons for placement prep
// Splits each lesson into two focused AI calls (core teaching +
// practice/interview material) so neither response risks hitting
// the model's output-token limit and getting truncated/shallow —
// the same fix that solved Mock Test's truncation bug.
// ============================================================
import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  Sparkles, Search, Send, BookOpen, Brain, Code2, Layers,
  Star, Zap, Globe,
  RotateCcw, Copy, CheckCheck, Lightbulb, Target, Trophy,
  ArrowRight, Hash, Cpu, Database, Network, X, ChevronDown, ChevronUp,
  AlertTriangle, CheckCircle2, MapPin, Compass, Youtube, ClipboardList, ExternalLink,
} from 'lucide-react';
import { fetchRaw } from '../../api/gemini';
import { useApp, GLOBAL_SECTIONS } from '../../context/AppContext';
import { CURATED_RESOURCES } from './YouTubeVideos';
import { findExactVideo } from '../../data/curatedVideoIndex';

// ── Match a lesson to a real curated playlist, so the video (a better
// medium for most of this) can be surfaced above the AI-generated text
// instead of the AI guessing a video that may not exist. ─────────────
const LESSON_CATEGORY_TO_PLAYLIST_CATEGORY = {
  algorithm: 'DSA',
  'data-structure': 'DSA',
  'database-concept': 'DBMS',
  'os-concept': 'OS',
  'networking-concept': 'CN',
  'system-design': 'System Design',
};
const LANGUAGE_HINTS = [
  { re: /\bjava\b(?!\s*script)/i, cat: 'Java' },
  { re: /\bpython\b/i, cat: 'Python' },
  { re: /c\+\+/i, cat: 'C++' },
  { re: /javascript|\bjs\b/i, cat: 'JavaScript' },
  { re: /\breact\b/i, cat: 'React' },
  { re: /\baws\b|cloud practitioner/i, cat: 'AWS' },
  { re: /docker|devops|ci\/cd|kubernetes/i, cat: 'DevOps' },
  { re: /\boop\b|polymorphism|inheritance|encapsulation|abstraction/i, cat: 'OOPS' },
  { re: /aptitude|quant|reasoning/i, cat: 'Aptitude' },
];

function resolvePlaylistCategory(lessonCategory, topic) {
  let cat = LESSON_CATEGORY_TO_PLAYLIST_CATEGORY[lessonCategory];
  if (!cat) {
    const hint = LANGUAGE_HINTS.find(h => h.re.test(topic || ''));
    cat = hint?.cat;
  }
  return cat || null;
}

// Prefer an exact, single video for the topic (from a hand-verified index of
// real videos within the playlist); fall back to the whole playlist when no
// specific video is indexed for it yet.
function findVideoMatch(lessonCategory, topic) {
  const cat = resolvePlaylistCategory(lessonCategory, topic);
  if (!cat) return null;
  const playlist = CURATED_RESOURCES.find(r => r.category === cat) || null;
  const exact = findExactVideo(cat, topic);
  if (exact) {
    return {
      title: exact.title,
      channel: playlist?.channel || '',
      description: `Exact video from ${playlist?.title || cat} — matched to this topic.`,
      url: `https://www.youtube.com/watch?v=${exact.vid}`,
      exact: true,
    };
  }
  if (!playlist) return null;
  return { ...playlist, exact: false };
}

// ── Suggested topics — placement-relevant only ──────────────────
const TOPIC_SEEDS = [
  { icon: Code2,     label: 'Binary Search',        cat: 'DSA' },
  { icon: Layers,    label: 'Dynamic Programming',  cat: 'DSA' },
  { icon: Hash,      label: 'Linked List',          cat: 'DSA' },
  { icon: Network,   label: 'Graph Traversal (BFS/DFS)', cat: 'DSA' },
  { icon: Database,  label: 'DBMS Normalization',   cat: 'DBMS' },
  { icon: Database,  label: 'SQL Joins',            cat: 'DBMS' },
  { icon: Cpu,       label: 'Process vs Thread',    cat: 'OS' },
  { icon: Cpu,       label: 'Deadlock',             cat: 'OS' },
  { icon: Globe,     label: 'TCP vs UDP',           cat: 'CN' },
  { icon: Globe,     label: 'OSI Model',            cat: 'CN' },
  { icon: Brain,     label: 'OOP — Polymorphism',   cat: 'OOP' },
  { icon: Layers,    label: 'System Design Basics', cat: 'System Design' },
];

// ── Which site sections make sense to jump to, per topic category ──
const CATEGORY_STUDY_LINKS = {
  algorithm:            [{ id: 'dsa', label: 'DSA Topics' }, { id: 'codingQs', label: 'Coding Questions' }],
  'data-structure':      [{ id: 'dsa', label: 'DSA Topics' }, { id: 'codingQs', label: 'Coding Questions' }],
  'database-concept':    [{ id: 'dbms', label: 'DBMS Topics' }],
  'os-concept':          [{ id: 'os', label: 'OS Topics' }],
  'networking-concept':  [{ id: 'cn', label: 'CN Topics' }],
  'system-design':       [{ id: 'roadmap', label: 'Prep Roadmap' }],
  'language-feature':    [{ id: 'codingQs', label: 'Coding Questions' }],
  other:                 [],
};

// ── Prompt builders ──────────────────────────────────────────────
function buildCorePrompt(topic) {
  return `You are an expert placement mentor and teacher preparing a BTech engineering student for technical interviews.
Teach "${topic}" thoroughly, like a great professor explaining it for the first time — not a dictionary definition.

Return ONLY valid JSON (no markdown fences, no text outside the JSON):
{
  "topic": "${topic}",
  "category": "algorithm | data-structure | database-concept | os-concept | networking-concept | language-feature | system-design | other",
  "definition": "clear, precise definition — 2-3 sentences",
  "whyItMatters": "why this concept/technique exists and what problem it solves — 2-3 sentences",
  "analogy": "a vivid, memorable real-life analogy that makes the concept click",
  "howItWorks": ["step 1, a full explanatory sentence", "step 2", "step 3", "step 4", "step 5"],
  "timeComplexity": "Big-O with a one-sentence reason, OR null if not applicable to this topic",
  "spaceComplexity": "Big-O with a one-sentence reason, OR null if not applicable",
  "advantages": ["advantage 1", "advantage 2", "advantage 3"],
  "disadvantages": ["disadvantage 1", "disadvantage 2"],
  "example": { "scenario": "a concrete example scenario", "walkthrough": "how the concept applies here, step by step" },
  "dryRun": { "input": "a specific example input", "trace": ["step with actual values", "next step with actual values", "..."], "output": "final result" },
  "code": { "language": "C++, or SQL/pseudocode if more appropriate for this topic", "snippet": "complete, correct, well-commented code" }
}
Rules:
- If "${topic}" is an algorithm or data structure: timeComplexity, spaceComplexity, code, and dryRun are REQUIRED (not null) — give real, correct complexity analysis and working code.
- If "${topic}" is a conceptual/theory topic (a DBMS/OS/CN idea, a design principle, a language feature with no single "run"): set timeComplexity/spaceComplexity to null, set dryRun to null if a step-by-step trace genuinely doesn't apply, and use "code" for a short SQL query or pseudocode illustration if relevant — else null.
- howItWorks needs at least 4 real steps. example and advantages/disadvantages must not be thin one-liners — this is a lesson, not a glossary entry.`;
}

function buildPracticePrompt(topic) {
  return `You are a placement mentor. For the topic "${topic}", generate interview and practice material for a BTech
student preparing for technical interviews.
Return ONLY valid JSON (no markdown fences):
{
  "commonMistakes": [{"mistake": "a specific mistake students make", "why": "why it happens / why it's wrong", "fix": "how to avoid it"}],
  "whenToUse": ["scenario where this is the right choice", "another scenario", "a third scenario"],
  "interviewQuestions": [{"question": "an interview question about this topic", "answer": "a complete, well-explained answer — a student should be able to answer well in an interview having read only this"}],
  "practiceQuestions": [{"question": "a practice problem or exercise", "hint": "a nudge in the right direction without giving the answer away", "difficulty": "Easy/Medium/Hard"}],
  "relatedTopics": ["a topic to study next or alongside this one", "another related topic", "a third", "a fourth"]
}
Provide at least 3 commonMistakes, 3 whenToUse scenarios, 5 interviewQuestions (ranging basic to advanced), 5 practiceQuestions, and 4 relatedTopics.`;
}

function buildQuickPrompt(topic) {
  return `You are a placement mentor giving a fast pre-interview revision summary for "${topic}" — for someone who has
studied it before and needs a sharp refresher, not a first lesson. Be concise but high-signal.
Return ONLY valid JSON (no markdown fences):
{
  "topic": "${topic}",
  "oneLiner": "the topic captured in one precise sentence",
  "keyPoints": ["sharp point 1", "sharp point 2", "sharp point 3", "sharp point 4", "sharp point 5"],
  "complexity": "Big-O summary if applicable, else null",
  "mustRemember": ["the fact most likely to trip someone up", "a second one", "a third"],
  "quickExample": "one short concrete example or code line if useful, else null"
}`;
}

// ── Parsing helper ───────────────────────────────────────────────
function parseJSON(text) {
  const strip = text.replace(/```(?:json)?/g, '').replace(/```/g, '').trim();
  try { return JSON.parse(strip); } catch { return null; }
}

// ── Fetch a full lesson (2 parallel calls, merged) ────────────────
async function fetchLesson(topic) {
  const [coreRaw, practiceRaw] = await Promise.all([
    fetchRaw(buildCorePrompt(topic)),
    fetchRaw(buildPracticePrompt(topic)),
  ]);
  const core = parseJSON(coreRaw);
  const practice = parseJSON(practiceRaw);
  if (!core && !practice) throw new Error('Could not parse the lesson. Please retry.');
  return { ...(core || {}), ...(practice || {}) };
}

async function fetchQuick(topic) {
  const raw = await fetchRaw(buildQuickPrompt(topic));
  const parsed = parseJSON(raw);
  if (!parsed) throw new Error('Could not parse the summary. Please retry.');
  return parsed;
}

// ── Small building blocks ────────────────────────────────────────
function CopyBtn({ text }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800); });
  };
  return (
    <button onClick={copy}
      className="btn btn-ghost" style={{ padding: '6px 10px', fontSize: '0.9rem', flexShrink: 0 }}>
      {copied ? <CheckCheck size={12} /> : <Copy size={12} />} {copied ? 'Copied!' : 'Copy'}
    </button>
  );
}

function LessonSection({ icon: Icon, title, children }) {
  return (
    <div style={{ marginBottom: 16, borderRadius: 10, border: '1px solid var(--border)', background: 'var(--surface)', padding: '20px 22px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        <Icon size={18} color="var(--text-muted)" />
        <span style={{ fontWeight: 600, fontSize: '1rem', color: 'var(--text-primary)' }}>{title}</span>
      </div>
      {children}
    </div>
  );
}

function AccordionQA({ items, questionKey = 'question', answerKey = 'answer', numbered = true }) {
  const [open, setOpen] = useState({});
  return (
    <div>
      {items.map((item, i) => (
        <div key={i} className={`accordion-item ${open[i] ? 'open' : ''}`} style={{ marginBottom: 8 }}>
          <div className="accordion-trigger" onClick={() => setOpen(o => ({ ...o, [i]: !o[i] }))}>
            <div className="accordion-trigger-left">
              {numbered && <span style={{ color: 'var(--text-muted)', fontSize: '0.925rem', minWidth: 18 }}>{i + 1}.</span>}
              <span className="accordion-trigger-text" style={{ fontSize: '0.9rem' }}>{item[questionKey]}</span>
            </div>
            {open[i] ? <ChevronUp size={14} className="accordion-chevron" /> : <ChevronDown size={14} className="accordion-chevron" />}
          </div>
          {open[i] && (
            <div className="accordion-content">
              <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.75 }}>{item[answerKey]}</div>
              {item.hint && !item[answerKey] && (
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>{item.hint}</div>
              )}
              {item.difficulty && (
                <span className={`badge ${item.difficulty === 'Easy' ? 'badge-low' : item.difficulty === 'Hard' ? 'badge-high' : 'badge-medium'}`} style={{ marginTop: 8, display: 'inline-block' }}>
                  {item.difficulty}
                </span>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ── Full lesson renderer ─────────────────────────────────────────
function LessonCard({ data }) {
  const { state, setSection } = useApp();
  const studyLinks = CATEGORY_STUDY_LINKS[data.category] || [];
  const video = findVideoMatch(data.category, data.topic);

  return (
    <div>
      {/* Header */}
      <div style={{ padding: '4px 0 20px', marginBottom: 20, borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 10 }}>
          <h2 style={{ fontSize: '1.75rem', lineHeight: 1.25, fontWeight: 600, color: 'var(--text-primary)' }}>{data.topic}</h2>
          <CopyBtn text={JSON.stringify(data, null, 2)} />
        </div>
        <p style={{ fontSize: '0.925rem', color: 'var(--text-secondary)', lineHeight: 1.8, margin: 0 }}>{data.definition}</p>
      </div>

      {/* Real video first — a good curated video teaches this better than
          generated text, especially for anything visual/step-by-step.
          Prefers an exact single video for the topic; falls back to the
          whole playlist when no specific video is indexed yet. */}
      {video && (
        <a href={video.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
          <div className="card clickable-card" style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
            <Youtube size={22} color="var(--primary)" style={{ flexShrink: 0 }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '0.9rem', color: 'var(--primary)', fontWeight: 500, marginBottom: 3 }}>
                {video.exact ? 'Exact video for this topic — watch it' : 'Best way to learn this — watch it'}
              </div>
              <div style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--text-primary)', marginBottom: 2 }}>
                {video.title} {video.channel && <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>· {video.channel}</span>}
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>{video.description}</div>
            </div>
            <ExternalLink size={16} color="var(--text-muted)" style={{ flexShrink: 0 }} />
          </div>
        </a>
      )}

      {/* Everything below is AI-generated reference material — code, complexity,
          practice questions — not a substitute for the video above. */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: video ? '4px 0 14px' : '0 0 14px' }}>
        <ClipboardList size={13} color="var(--text-muted)" />
        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
          AI Reference Notes{video ? ' — read after the video' : ''}
        </span>
      </div>

      <LessonSection icon={Lightbulb} title="Why It Matters">
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.75, margin: 0 }}>{data.whyItMatters}</p>
      </LessonSection>

      {data.analogy && (
        <LessonSection icon={Compass} title="Real-Life Analogy">
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.75, margin: 0, fontStyle: 'italic' }}>{data.analogy}</p>
        </LessonSection>
      )}

      {data.howItWorks?.length > 0 && (
        <LessonSection icon={Layers} title="How It Works — Step by Step">
          {data.howItWorks.map((step, i) => (
            <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 8 }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.925rem', flexShrink: 0 }}>{i + 1}.</span>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>{step}</span>
            </div>
          ))}
        </LessonSection>
      )}

      {(data.timeComplexity || data.spaceComplexity) && (
        <div className="grid-2" style={{ marginBottom: 16 }}>
          {data.timeComplexity && (
            <div className="stat-card" style={{ textAlign: 'left' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 4 }}>Time Complexity</div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-primary)', lineHeight: 1.6 }}>{data.timeComplexity}</div>
            </div>
          )}
          {data.spaceComplexity && (
            <div className="stat-card" style={{ textAlign: 'left' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 4 }}>Space Complexity</div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-primary)', lineHeight: 1.6 }}>{data.spaceComplexity}</div>
            </div>
          )}
        </div>
      )}

      {(data.advantages?.length > 0 || data.disadvantages?.length > 0) && (
        <div className="grid-2" style={{ marginBottom: 16 }}>
          {data.advantages?.length > 0 && (
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10, fontWeight: 600, fontSize: '1rem' }}>
                <CheckCircle2 size={17} color="var(--success)" /> Advantages
              </div>
              {data.advantages.map((a, i) => (
                <div key={i} style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: 6, lineHeight: 1.6 }}>→ {a}</div>
              ))}
            </div>
          )}
          {data.disadvantages?.length > 0 && (
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10, fontWeight: 600, fontSize: '1rem' }}>
                <AlertTriangle size={17} color="var(--error)" /> Disadvantages
              </div>
              {data.disadvantages.map((d, i) => (
                <div key={i} style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: 6, lineHeight: 1.6 }}>→ {d}</div>
              ))}
            </div>
          )}
        </div>
      )}

      {data.example && (
        <LessonSection icon={Target} title="Example">
          <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)', marginBottom: 6 }}>{data.example.scenario}</div>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.75, margin: 0 }}>{data.example.walkthrough}</p>
        </LessonSection>
      )}

      {data.dryRun && (
        <LessonSection icon={Zap} title="Dry Run">
          <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: 8 }}><strong>Input:</strong> {data.dryRun.input}</div>
          {data.dryRun.trace?.map((step, i) => (
            <div key={i} style={{ display: 'flex', gap: 10, padding: '7px 0', borderBottom: '1px solid var(--border)' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', flexShrink: 0 }}>{i + 1}</span>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontFamily: 'JetBrains Mono, monospace' }}>{step}</span>
            </div>
          ))}
          <div style={{ fontSize: '0.925rem', color: 'var(--text-primary)', marginTop: 10 }}><strong>Output:</strong> {data.dryRun.output}</div>
        </LessonSection>
      )}

      {data.code && (
        <LessonSection icon={Code2} title={`Code${data.code.language ? ` (${data.code.language})` : ''}`}>
          <pre className="code-block" style={{ margin: 0 }}>{data.code.snippet}</pre>
        </LessonSection>
      )}

      {data.commonMistakes?.length > 0 && (
        <LessonSection icon={AlertTriangle} title="Common Mistakes to Avoid">
          {data.commonMistakes.map((m, i) => (
            <div key={i} style={{ padding: '10px 0', borderBottom: i < data.commonMistakes.length - 1 ? '1px solid var(--border)' : 'none' }}>
              <div style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-primary)', marginBottom: 3 }}>{m.mistake}</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 2 }}>{m.why}</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--green)' }}>Fix: {m.fix}</div>
            </div>
          ))}
        </LessonSection>
      )}

      {data.whenToUse?.length > 0 && (
        <LessonSection icon={MapPin} title="When to Use It">
          {data.whenToUse.map((w, i) => (
            <div key={i} style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: 6, lineHeight: 1.6 }}>→ {w}</div>
          ))}
        </LessonSection>
      )}

      {data.interviewQuestions?.length > 0 && (
        <LessonSection icon={Trophy} title="Common Interview Questions">
          <AccordionQA items={data.interviewQuestions} />
        </LessonSection>
      )}

      {data.practiceQuestions?.length > 0 && (
        <LessonSection icon={Target} title="Practice Questions">
          <AccordionQA items={data.practiceQuestions} questionKey="question" answerKey="hint" />
        </LessonSection>
      )}

      {/* Continue studying — connects the lesson back to the rest of the site */}
      {(studyLinks.length > 0 || data.relatedTopics?.length > 0) && (
        <div style={{ padding: '20px 22px', borderRadius: 10, background: 'var(--bg-card)', border: '1px solid var(--border-card)' }}>
          <div style={{ fontWeight: 600, fontSize: '1rem', color: 'var(--text-primary)', marginBottom: 12 }}>
            Continue Studying
          </div>
          {studyLinks.length > 0 && (
            <div style={{ marginBottom: data.relatedTopics?.length ? 14 : 0 }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 8 }}>
                Practice this on PlacePrep
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {studyLinks.map(link => (
                  <button key={link.id}
                    disabled={!state.company}
                    onClick={() => setSection(link.id)}
                    title={!state.company ? 'Search a company first to unlock this' : ''}
                    className="btn btn-secondary" style={{ padding: '7px 12px', cursor: state.company ? 'pointer' : 'not-allowed' }}>
                    {link.label} <ArrowRight size={12} />
                  </button>
                ))}
              </div>
            </div>
          )}
          {data.relatedTopics?.length > 0 && (
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 8 }}>
                Related Topics — click to learn
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {data.relatedTopics.map((t, i) => (
                  <span key={i} className="chip" data-related-topic={t} style={{ cursor: 'pointer' }}>{t}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Quick revision renderer ───────────────────────────────────────
function QuickCard({ data }) {
  return (
    <div style={{ padding: 24, borderRadius: 10, background: 'var(--surface)', border: '1px solid var(--border)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 14 }}>
        <h2 style={{ fontSize: '1.5rem', lineHeight: 1.3, fontWeight: 600, color: 'var(--text-primary)' }}>{data.topic}</h2>
        <CopyBtn text={JSON.stringify(data, null, 2)} />
      </div>
      <p style={{ fontSize: '0.925rem', color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 16 }}>{data.oneLiner}</p>

      <div style={{ marginBottom: 16 }}>
        <div style={{ fontWeight: 600, fontSize: '1rem', marginBottom: 8 }}>Key Points</div>
        {data.keyPoints?.map((p, i) => (
          <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 6, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            <span style={{ color: 'var(--text-muted)', flexShrink: 0 }}>•</span> {p}
          </div>
        ))}
      </div>

      {data.complexity && (
        <div style={{ marginBottom: 16, padding: '10px 14px', background: 'var(--bg-secondary)', borderRadius: 10, fontSize: '0.9rem' }}>
          <strong>Complexity:</strong> {data.complexity}
        </div>
      )}

      {data.quickExample && (
        <pre className="code-block" style={{ marginBottom: 16 }}>{data.quickExample}</pre>
      )}

      {data.mustRemember?.length > 0 && (
        <div className="callout" style={{ marginBottom: 0 }}>
          <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 8 }}>Must Remember</div>
          {data.mustRemember.map((m, i) => (
            <div key={i} style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: 4 }}>• {m}</div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── History pill ──────────────────────────────────────────────────
function HistoryPill({ item, onClick, onRemove }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 10px', borderRadius: 6,
      background: 'var(--surface)', border: '1px solid var(--border-card)', cursor: 'pointer',
      fontSize: '0.85rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}
      onClick={() => onClick(item)}>
      <Hash size={13} />
      {item.length > 30 ? item.slice(0, 30) + '…' : item}
      <button onClick={e => { e.stopPropagation(); onRemove(item); }}
        style={{ marginLeft: 4, background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center' }}>
        <X size={13} />
      </button>
    </div>
  );
}

function TypingDots({ color }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
      {[0, 1, 2].map(i => (
        <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: color, animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite` }} />
      ))}
    </div>
  );
}

// ── Main AI Learning Hub Page ──────────────────────────────────────
export default function AILearningHub() {
  const { state, clearAILearnTopic } = useApp();
  const [query, setQuery]         = useState('');
  const [loading, setLoading]     = useState(false);
  const [result, setResult]       = useState(null);
  const [error, setError]         = useState(null);
  const [currentTopic, setTopic]  = useState('');
  const [activeColor, setColor]   = useState('var(--primary)');
  const [mode, setMode]           = useState('learn');
  const [history, setHistory]     = useState(() => {
    try { return JSON.parse(localStorage.getItem('ai_learn_history') || '[]'); } catch { return []; }
  });
  const inputRef = useRef(null);

  const saveHistory = (topic) => {
    const updated = [topic, ...history.filter(h => h !== topic)].slice(0, 12);
    setHistory(updated);
    localStorage.setItem('ai_learn_history', JSON.stringify(updated));
  };

  const removeHistory = (topic) => {
    const updated = history.filter(h => h !== topic);
    setHistory(updated);
    localStorage.setItem('ai_learn_history', JSON.stringify(updated));
  };

  const handleSearch = useCallback(async (topicOverride, modeOverride) => {
    const topic = (topicOverride || query).trim();
    if (!topic) return;
    const activeMode = modeOverride || mode;

    const seed = TOPIC_SEEDS.find(s => s.label === topic);
    const col = seed?.color || 'var(--primary)';

    setLoading(true);
    setError(null);
    setResult(null);
    setTopic(topic);
    setColor(col);
    setQuery(topic);
    saveHistory(topic);

    try {
      const data = activeMode === 'quick' ? await fetchQuick(topic) : await fetchLesson(topic);
      setResult(data);
    } catch (e) {
      setError(e.message || 'Failed to generate content. Please retry.');
    } finally {
      setLoading(false);
    }
  }, [query, mode, history]);

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSearch(); }
  };

  // A "deep dive" link elsewhere (e.g. a role's Topics to Prepare) can land here
  // with a topic pre-selected — run it once, then clear so revisiting doesn't re-trigger.
  useEffect(() => {
    if (state.aiLearnPendingTopic) {
      handleSearch(state.aiLearnPendingTopic);
      clearAILearnTopic();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.aiLearnPendingTopic]);

  // Clicking a "related topic" chip re-runs the search for that topic
  const handleResultClick = (e) => {
    const chip = e.target.closest('[data-related-topic]');
    if (chip) handleSearch(chip.getAttribute('data-related-topic'));
  };

  const MODES = [
    { id: 'learn', icon: BookOpen, label: 'Full Lesson',    desc: 'Deep, structured teaching' },
    { id: 'quick', icon: Zap,      label: 'Quick Revision', desc: 'Fast refresher before an interview' },
  ];

  return (
    <div style={{ maxWidth: 860, margin: '0 auto' }}>

      {/* ── Header ── */}
      <div style={{ textAlign: 'center', marginBottom: 36 }}>
        <div style={{ fontSize: '0.925rem', color: 'var(--text-secondary)', fontWeight: 500, marginBottom: 8 }}>
          AI Learning Hub
        </div>
        <h1 style={{ fontSize: '1.875rem', fontWeight: 600, marginBottom: 10, lineHeight: 1.25 }}>
          Master Any{' '}
          <span>
            Placement Topic
          </span>
        </h1>
        <p style={{ fontSize: '0.925rem', color: 'var(--text-muted)', maxWidth: 540, margin: '0 auto' }}>
          Finds you a real curated video where one exists, plus AI-generated reference notes —
          code, complexity, common mistakes, and interview questions to study alongside it.
        </p>
      </div>

      {/* ── Mode selector ── */}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 24, flexWrap: 'wrap' }}>
        {MODES.map(m => {
          const Icon = m.icon;
          const active = mode === m.id;
          return (
            <button key={m.id} onClick={() => setMode(m.id)}
              className={`subtab ${active ? 'active' : ''}`} style={{ flexWrap: 'wrap' }}>
              <Icon size={16} /> {m.label}
              <span style={{ fontSize: '0.8rem', color: active ? 'inherit' : 'var(--text-muted)', fontWeight: 400 }}>— {m.desc}</span>
            </button>
          );
        })}
      </div>

      {/* ── Search bar ── */}
      <div style={{ position: 'relative', marginBottom: 20 }}>
        <div className="learn-search">
          <Search size={18} style={{ marginLeft: 18, color: 'var(--text-muted)', flexShrink: 0 }} />
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKey}
            disabled={loading}
            placeholder="Type any placement topic — Binary Search, Normalization, TCP vs UDP…"
            autoComplete="off"
            style={{ flex: 1, minWidth: 0, padding: '14px 12px', background: 'transparent', border: 'none',
              color: 'var(--text-primary)', fontSize: '1rem', outline: 'none' }}
          />
          <button
            onClick={() => handleSearch()}
            disabled={loading || !query.trim()}
            className="btn btn-primary" style={{ margin: 6, padding: '9px 18px', flexShrink: 0 }}>
            {loading ? <TypingDots color="var(--text-muted)" /> : <><Send size={15} /> Learn</>}
          </button>
        </div>
      </div>

      {/* ── History ── */}
      {history.length > 0 && !result && !loading && (
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 8 }}>Recent</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {history.map(h => (
              <HistoryPill key={h} item={h} onClick={t => { setQuery(t); handleSearch(t); }} onRemove={removeHistory} />
            ))}
          </div>
        </div>
      )}

      {/* ── Suggested topics ── */}
      {!result && !loading && (
        <div style={{ marginBottom: 36 }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 14 }}>
            Popular Placement Topics
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 10 }}>
            {TOPIC_SEEDS.map(({ icon: Icon, label, cat }) => (
              <button key={label} onClick={() => { setQuery(label); handleSearch(label); }}
                className="card clickable-card"
                style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', textAlign: 'left' }}>
                <Icon size={18} color="var(--text-muted)" style={{ flexShrink: 0 }} />
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-primary)', lineHeight: 1.3 }}>{label}</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: 2 }}>{cat}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Loading state ── */}
      {loading && (
        <div style={{ padding: '48px 24px', textAlign: 'center', borderRadius: 10, background: 'var(--bg-card)', border: '1px solid var(--border-card)', marginBottom: 24 }}>
          <div style={{ marginBottom: 20 }}>
            <div style={{ marginBottom: 14 }}>
              <Brain size={26} color={activeColor} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'center' }}><TypingDots color={activeColor} /></div>
          </div>
          <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>
            {mode === 'quick' ? 'Building your quick revision for' : 'Building your full lesson on'} "{currentTopic}"
          </div>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            {mode === 'quick' ? 'Summarizing the essentials…' : 'Explanation, dry run, code, and practice questions — this can take a moment.'}
          </div>
        </div>
      )}

      {/* ── Error ── */}
      {error && (
        <div style={{ padding: '14px 18px', borderRadius: 8, background: 'var(--error-light)', border: '1px solid var(--error-border)',
          marginBottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ fontSize: '0.925rem', color: 'var(--red)' }}><AlertTriangle className="inline-icon" size={16} />{error}</div>
          <button onClick={() => handleSearch(currentTopic)} className="btn btn-secondary" style={{ padding: '7px 12px' }}>
            <RotateCcw size={13} /> Retry
          </button>
        </div>
      )}

      {/* ── Result ── */}
      {result && !loading && (
        <div onClick={handleResultClick}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
            <button onClick={() => { setResult(null); setQuery(''); setError(null); setTimeout(() => inputRef.current?.focus(), 100); }} className="btn btn-secondary">
              ← New Search
            </button>
            <button
              onClick={() => handleSearch(currentTopic, mode === 'learn' ? 'quick' : 'learn')} className="btn btn-secondary">
              {mode === 'learn' ? <><Zap size={12} /> Switch to Quick Revision</> : <><BookOpen size={12} /> Switch to Full Lesson</>}
            </button>
          </div>

          {mode === 'quick'
            ? <QuickCard data={result} />
            : <LessonCard data={result} />}
        </div>
      )}
    </div>
  );
}
