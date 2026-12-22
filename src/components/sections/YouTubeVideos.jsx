// ============================================================
// Video Resources — hand-curated, verified real playlists/videos.
// No AI generation here: an LLM cannot reliably know real YouTube
// video/playlist IDs, so previous versions asked it to invent
// "search queries" instead of real links, which meant every click
// opened a YouTube search rather than the actual video. Every URL
// below was opened and confirmed real before being added.
// ============================================================
import React, { useState } from 'react';
import { Youtube, Search, ExternalLink, ListVideo, Video } from 'lucide-react';

// Every entry below is a real, verified YouTube URL (playlist or video) —
// confirmed to exist and match its description before being added here.
export const CURATED_RESOURCES = [
  { category: 'DSA', title: "Striver's A2Z DSA Course", channel: 'takeUforward', type: 'playlist',
    url: 'https://www.youtube.com/playlist?list=PLgUwDviBIf0oF6QL8m22w1hIDC1vJ_BHz',
    description: 'The most widely-used structured DSA course for placements — 300+ lessons from arrays to advanced DP.' },
  { category: 'DBMS', title: 'DBMS (Database Management System) Complete Playlist', channel: 'Gate Smashers', type: 'playlist',
    url: 'https://www.youtube.com/playlist?list=PLxCzCOWd7aiFAN6I8CuViBuCdJgiOkT2Y',
    description: 'Full DBMS theory — normalization, transactions, indexing, and SQL fundamentals for interviews.' },
  { category: 'OS', title: 'Operating System Complete Playlist', channel: 'Gate Smashers', type: 'playlist',
    url: 'https://www.youtube.com/playlist?list=PLxCzCOWd7aiGz9donHRrE9I3Mwn6XdP8p',
    description: 'Processes, threads, deadlocks, memory management, and scheduling — the OS topics interviews test.' },
  { category: 'CN', title: 'Computer Networks Complete Playlist', channel: 'Gate Smashers', type: 'playlist',
    url: 'https://www.youtube.com/playlist?list=PLxCzCOWd7aiGFBD2-2joCpWOLUrDLvVV_',
    description: 'OSI model, TCP/IP, routing, and network security explained from the ground up.' },
  { category: 'OOPS', title: 'Object Oriented Programming (C++)', channel: 'Neso Academy', type: 'playlist',
    url: 'https://www.youtube.com/playlist?list=PLBlnK6fEyqRhoD7JxXd_untFzygrlOCbT',
    description: 'Classes, objects, inheritance, and polymorphism — core OOP concepts every interview tests.' },
  { category: 'System Design', title: 'System Design Playlist', channel: 'Gaurav Sen', type: 'playlist',
    url: 'https://www.youtube.com/playlist?list=PLMCXHnjXnTnvo6alSjVkgxV-VH6EPyvoX',
    description: 'Scalability, databases, caching, and real system design interview walkthroughs.' },
  { category: 'Aptitude', title: 'Aptitude Preparation for Campus Placement', channel: 'Code Step By Step', type: 'playlist',
    url: 'https://www.youtube.com/playlist?list=PL8p2I9GklV454LdGfDOw0KkNazKuA-6B2',
    description: 'Quantitative aptitude and logical reasoning structured specifically for campus placement tests.' },
  { category: 'Java', title: 'Java + DSA + Interview Preparation Course', channel: 'Kunal Kushwaha', type: 'playlist',
    url: 'https://www.youtube.com/playlist?list=PL9gnSGHSqcnr_DxHsP7AW9ftq0AtAyYqJ',
    description: 'Java fundamentals combined with DSA and interview-focused problem solving.' },
  { category: 'Python', title: 'Python for Beginners (Full Course)', channel: 'CodeWithHarry', type: 'playlist',
    url: 'https://www.youtube.com/playlist?list=PLu0W_9lII9agwh1XjRt242xIpHhPT2llg',
    description: '100-lesson Python course from basics to advanced, beginner-friendly.' },
  { category: 'C++', title: 'C++ Tutorials', channel: 'CodeWithHarry', type: 'playlist',
    url: 'https://www.youtube.com/playlist?list=PLu0W_9lII9agpFUAlPFe_VNSlXW5uE0YL',
    description: 'Complete C++ course covering syntax, memory management, and OOP for DSA-ready coding.' },
  { category: 'JavaScript', title: 'Namaste JavaScript', channel: 'Akshay Saini', type: 'playlist',
    url: 'https://www.youtube.com/playlist?list=PLlasXeu85E9cQ32gLCvAvr9vNaUccPVNP',
    description: 'The definitive deep-dive into how JavaScript actually works — closures, execution context, event loop.' },
  { category: 'React', title: 'React Tutorials', channel: 'freeCodeCamp.org', type: 'playlist',
    url: 'https://www.youtube.com/playlist?list=PLWKjhJtqVAbkArDMazoARtNz1aMwNWmvC',
    description: 'Full React course from beginner fundamentals through building real applications.' },
  { category: 'DevOps', title: 'DevOps Courses', channel: 'freeCodeCamp.org', type: 'playlist',
    url: 'https://www.youtube.com/playlist?list=PLWKjhJtqVAbkzvvpY12KkfiIGso9A_Ixs',
    description: 'Docker, CI/CD, and core DevOps practices for engineering interviews.' },
  { category: 'AWS', title: 'AWS Certified Cloud Practitioner Course (CLF-C02)', channel: 'freeCodeCamp.org', type: 'video',
    url: 'https://www.youtube.com/watch?v=7HKot-brXFE',
    description: 'Full certification-prep course covering AWS core services and cloud fundamentals.' },
  { category: 'Interview Prep', title: 'How to Crack Technical Interview of Any Company', channel: 'Placement Preparation', type: 'video',
    url: 'https://www.youtube.com/watch?v=qV8aVoYQ6Lk',
    description: 'Strategy and mindset for approaching technical interview rounds at any company.' },
  { category: 'Resume', title: 'How to Make Ultimate Resume — Step by Step Guide for Software Engineers', channel: 'Apna College', type: 'video',
    url: 'https://www.youtube.com/watch?v=y3R9e2L8I9E',
    description: 'Step-by-step guide to building a resume that actually gets shortlisted.' },
  { category: 'HR', title: '40 Most Asked HR Interview Questions and Answers', channel: 'upGrad', type: 'video',
    url: 'https://www.youtube.com/watch?v=zIm_k9j0C50',
    description: 'Common HR round questions with model answers for freshers.' },
  { category: 'Projects', title: 'Build 4 Full Stack Projects in 23 Hours', channel: 'freeCodeCamp.org', type: 'video',
    url: 'https://www.youtube.com/watch?v=MDZC8VDZnV8',
    description: 'Hands-on bootcamp building real, resume-worthy full stack projects.' },
];

function ResourceCard({ item }) {
  return (
    <a href={item.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
      <div className="video-card" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '14px 16px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <span className="badge">{item.category}</span>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5 }}>
            {item.type === 'playlist' ? <ListVideo size={14} /> : <Youtube size={14} />}
            {item.type === 'playlist' ? 'Playlist' : 'Video'}
          </div>
        </div>
        <div style={{ padding: '10px 16px 14px', flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ fontWeight: 600, fontSize: '0.925rem', lineHeight: 1.4, color: 'var(--text-primary)' }}>{item.title}</div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5 }}>
            <Youtube size={14} /> {item.channel}
          </div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.55, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
            {item.description}
          </div>
        </div>
        <div style={{ padding: '10px 16px', borderTop: '1px solid var(--border-card)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Opens directly on YouTube</span>
          <ExternalLink size={13} color="var(--text-muted)" />
        </div>
      </div>
    </a>
  );
}

export default function YouTubeVideos() {
  const [catFilter, setCat] = useState('All');
  const [search, setSearch] = useState('');

  const categories = ['All', ...CURATED_RESOURCES.map(v => v.category)];

  const filtered = CURATED_RESOURCES.filter(v => {
    const matchCat  = catFilter === 'All' || v.category === catFilter;
    const matchSrch = !search || v.title.toLowerCase().includes(search.toLowerCase()) ||
      v.channel.toLowerCase().includes(search.toLowerCase()) || v.category.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSrch;
  });

  return (
    <div>
      <div className="section-header">
        <div className="section-icon"><Youtube size={24} /></div>
        <div>
          <h1 className="section-title">Video Resources</h1>
          <p className="section-subtitle">
            {CURATED_RESOURCES.length} hand-picked, verified playlists and courses — every card opens the real video directly
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <Search size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by topic, title, or channel…"
            className="form-input" style={{ paddingLeft: 38 }} />
        </div>
      </div>

      <div className="chip-grid" style={{ marginBottom: 24 }}>
        {categories.map(c => (
          <span key={c} className={`chip ${catFilter === c ? 'active' : ''}`}
            onClick={() => setCat(c)} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            {c}
          </span>
        ))}
      </div>

      {filtered.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(260px, 100%), 1fr))', gap: 16 }}>
          {filtered.map((v, i) => <ResourceCard key={i} item={v} />)}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-state-icon"><Video className="inline-icon" size={16} /></div>
          <div className="empty-state-title">No videos match your search</div>
        </div>
      )}
    </div>
  );
}
