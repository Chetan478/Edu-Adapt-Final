import { useState } from 'react';
import { ArrowRight, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import { subjectsData } from '../data/subjects';
import { recommendationsData } from '../data/recommendations';
import { images } from '../assets/images';

const learningCategories = ['All', 'Systems', 'Algorithms', 'Databases', 'Networking'];

const topics = [
  { id: 'top-1', title: 'Process Synchronization & Semaphores', category: 'Systems', level: 'Intermediate', est: '35 min', icon: images.icons.settingsGears },
  { id: 'top-2', title: 'Dynamic Programming Patterns', category: 'Algorithms', level: 'Advanced', est: '50 min', icon: images.icons.programmingLaptop },
  { id: 'top-3', title: 'Query Optimization & Execution Plans', category: 'Databases', level: 'Intermediate', est: '40 min', icon: images.icons.database },
  { id: 'top-4', title: 'TLS 1.3 & Public Key Cryptography', category: 'Networking', level: 'Intermediate', est: '30 min', icon: images.icons.securityShield },
  { id: 'top-5', title: 'Virtual Memory & Page Replacement', category: 'Systems', level: 'Beginner', est: '25 min', icon: images.icons.desktopMonitor },
  { id: 'top-6', title: 'Graph BFS, DFS & Topological Sort', category: 'Algorithms', level: 'Beginner', est: '45 min', icon: images.icons.aiChip },
];

export default function Learn() {
  const [cat, setCat] = useState('All');

  const visibleTopics =
    cat === 'All' ? topics : topics.filter((t) => t.category === cat);

  return (
    <div>
      <PageHeader
        section="Main Navigation"
        title="Learn"
      />

      {/* Curated Learning Paths */}
      <div
        className="edu-card edu-card--mint"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          marginBottom: 24,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <img
            src={images.icons.learningTarget}
            alt="Learning target"
            className="illustration-contain"
            style={{ width: 56, height: 56 }}
          />
          <div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>
              Guided Semester Readiness Path
            </h2>
          </div>
        </div>
        <Link to="/career-paths" className="btn btn-primary btn-sm">
          <Compass size={15} /> View IT Career Paths
        </Link>
      </div>

      {/* Category Filter + Topic Cards */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          marginBottom: 16,
        }}
      >
        <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Subject & Topic Discovery</h2>
        <div className="tabs-row">
          {learningCategories.map((c) => (
            <button
              key={c}
              type="button"
              className={`tab-btn ${cat === c ? 'active' : ''}`}
              onClick={() => setCat(c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: 14,
          marginBottom: 28,
        }}
      >
        {visibleTopics.map((topic) => (
          <div
            key={topic.id}
            className="edu-card edu-card--interactive"
            style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <img
                src={topic.icon}
                alt={topic.title}
                className="illustration-contain"
                style={{ width: 42, height: 42 }}
              />
              <span className="badge badge-lavender">{topic.level}</span>
            </div>
            <h3 style={{ fontSize: '1rem', fontWeight: 800 }}>{topic.title}</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {topic.category} • Estimated {topic.est}
            </p>
            <Link to="/notes-studio" className="btn btn-outline btn-sm" style={{ marginTop: 'auto' }}>
              Start Topic <ArrowRight size={14} />
            </Link>
          </div>
        ))}
      </div>

      {/* Core Subject Paths + Recommended Resources */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 18 }}>
        <div className="edu-card">
          <h2 style={{ fontSize: '1.08rem', fontWeight: 800, marginBottom: 12 }}>
            Core Subject Paths
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {subjectsData.map((s) => (
              <div
                key={s.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: 10,
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-surface-alt)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <img src={s.illustration} alt="" style={{ width: 32, height: 32, objectFit: 'contain' }} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{s.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{s.currentTopic}</div>
                  </div>
                </div>
                <span className="badge badge-blue">{s.progress}%</span>
              </div>
            ))}
          </div>
        </div>

        <div className="edu-card">
          <h2 style={{ fontSize: '1.08rem', fontWeight: 800, marginBottom: 12 }}>
            Recommended Resources
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {recommendationsData.slice(0, 5).map((r) => (
              <Link
                key={r.id}
                to={r.route}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: 10,
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-surface-alt)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <img src={r.icon} alt="" style={{ width: 30, height: 30, objectFit: 'contain' }} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{r.title}</div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{r.duration}</div>
                  </div>
                </div>
                <span className={`badge ${r.badge}`}>{r.type}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
