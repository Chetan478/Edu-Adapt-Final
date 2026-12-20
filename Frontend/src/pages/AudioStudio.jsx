import { useEffect, useMemo, useRef, useState } from 'react';
import { Bookmark, Pause, Play, Search, SkipBack, SkipForward, Volume2 } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import { images } from '../assets/images';

const PODCAST_EPISODES = [
  {
    id: 'pod-java',
    title: 'Java JVM Memory & Garbage Collection',
    subject: 'Java',
    durationSec: 495,
    durationLabel: '08:15',
    category: 'Recommended',
    artBg: 'linear-gradient(135deg, #FFE0D2, #FFF8EF)',
    summary: 'Heap generations, GC pause trade-offs, and practical memory tuning tips for exams and interviews.',
  },
  {
    id: 'pod-dbms',
    title: 'ACID Properties & Isolation Levels',
    subject: 'DBMS',
    durationSec: 402,
    durationLabel: '06:42',
    category: 'Recommended',
    artBg: 'linear-gradient(135deg, #D9C7F7, #EFE6FD)',
    summary: 'How databases prevent dirty reads, non-repeatable reads, and phantom reads under concurrent load.',
  },
  {
    id: 'pod-cn',
    title: 'TCP 3-Way Handshake & Flow Control',
    subject: 'Computer Networks',
    durationSec: 330,
    durationLabel: '05:30',
    category: 'Recommended',
    artBg: 'linear-gradient(135deg, #B7D8F7, #E8F3FD)',
    summary: 'SYN/ACK sequencing, sliding windows, and how AIMD prevents network congestion.',
  },
  {
    id: 'pod-se',
    title: 'Agile Scrum Roles & SOLID Principles',
    subject: 'Software Engineering',
    durationSec: 380,
    durationLabel: '06:20',
    category: 'Core CS',
    artBg: 'linear-gradient(135deg, #C9F0E5, #EBFBF6)',
    summary: 'Keeping software cohesive, loosely coupled, and adaptable across iterative sprint cycles.',
  },
  {
    id: 'pod-py',
    title: 'Python Generators & AsyncIO Mental Model',
    subject: 'Python',
    durationSec: 420,
    durationLabel: '07:00',
    category: 'Extra-Curriculum',
    artBg: 'linear-gradient(135deg, #B7D8F7, #D9C7F7)',
    summary: 'When to pick lazy generators over lists and how cooperative concurrency works.',
  },
  {
    id: 'pod-aws',
    title: 'AWS Security Basics: IAM & VPC Design',
    subject: 'AWS',
    durationSec: 455,
    durationLabel: '07:35',
    category: 'Extra-Curriculum',
    artBg: 'linear-gradient(135deg, #FFE0D2, #D9C7F7)',
    summary: 'Least-privilege roles, public vs private subnets, and stateful security groups.',
  },
];

const SUBJECT_TABS = ['All', 'Java', 'DBMS', 'Computer Networks', 'Software Engineering', 'Python', 'AWS', 'Saved'];

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export default function AudioStudio() {
  const [subjectTab, setSubjectTab] = useState('All');
  const [search, setSearch] = useState('');
  const [savedIds, setSavedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('eduadapt_saved_podcasts') || '[]');
    } catch {
      return [];
    }
  });
  const [recentIds, setRecentIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('eduadapt_recent_podcasts') || '[]');
    } catch {
      return [];
    }
  });

  const [activeId, setActiveId] = useState(PODCAST_EPISODES[0].id);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const timerRef = useRef(null);

  const activeEpisode = PODCAST_EPISODES.find((e) => e.id === activeId) || PODCAST_EPISODES[0];

  useEffect(() => {
    if (!isPlaying) {
      if (timerRef.current) clearInterval(timerRef.current);
      return undefined;
    }
    timerRef.current = setInterval(() => {
      setElapsed((prev) => {
        if (prev + 1 >= activeEpisode.durationSec) {
          setIsPlaying(false);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, activeEpisode.durationSec]);

  const toggleSave = (id) => {
    setSavedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      localStorage.setItem('eduadapt_saved_podcasts', JSON.stringify(next));
      return next;
    });
  };

  const selectEpisode = (ep) => {
    setActiveId(ep.id);
    setElapsed(0);
    setIsPlaying(true);
    setRecentIds((prev) => {
      const next = [ep.id, ...prev.filter((x) => x !== ep.id)].slice(0, 4);
      localStorage.setItem('eduadapt_recent_podcasts', JSON.stringify(next));
      return next;
    });
  };

  const filtered = useMemo(() => {
    return PODCAST_EPISODES.filter((ep) => {
      const matchTab =
        subjectTab === 'All'
          ? true
          : subjectTab === 'Saved'
            ? savedIds.includes(ep.id)
            : ep.subject === subjectTab;
      const matchQ =
        ep.title.toLowerCase().includes(search.toLowerCase()) ||
        ep.subject.toLowerCase().includes(search.toLowerCase());
      return matchTab && matchQ;
    });
  }, [subjectTab, search, savedIds]);

  const recentEpisodes = recentIds
    .map((id) => PODCAST_EPISODES.find((e) => e.id === id))
    .filter(Boolean);

  return (
    <div>
      <PageHeader section="Learning Tools" title="Podcast" />

      {/* Active Player */}
      <div className="edu-card edu-card--lavender" style={{ marginBottom: 22 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 18 }}>
          <div
            style={{
              width: 82,
              height: 82,
              borderRadius: 18,
              background: activeEpisode.artBg,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              border: '1px solid var(--border-color)',
            }}
          >
            <img src={images.icons.audioHeadphones} alt="" style={{ width: 52, height: 52, objectFit: 'contain' }} />
          </div>

          <div style={{ flex: '1 1 260px', minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span className="badge badge-navy">{activeEpisode.subject}</span>
              <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                Audio preview timer • Ready for AI-generated audio
              </span>
            </div>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 900 }}>{activeEpisode.title}</h2>
            <div style={{ marginTop: 10 }}>
              <input
                type="range"
                min={0}
                max={activeEpisode.durationSec}
                value={elapsed}
                onChange={(e) => setElapsed(Number(e.target.value))}
                aria-label="Playback progress"
                style={{ width: '100%', accentColor: 'var(--color-deep-navy)' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                <span>{formatTime(elapsed)}</span>
                <span>{activeEpisode.durationLabel}</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setElapsed((p) => Math.max(0, p - 15))}
              aria-label="Back 15 seconds"
            >
              <SkipBack size={16} />
            </button>
            <button
              type="button"
              className="btn btn-primary"
              style={{ borderRadius: 'var(--radius-full)', padding: '10px 22px' }}
              onClick={() => setIsPlaying((p) => !p)}
            >
              {isPlaying ? <Pause size={16} /> : <Play size={16} />}
              {isPlaying ? 'Pause' : 'Play'}
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setElapsed((p) => Math.min(activeEpisode.durationSec, p + 15))}
              aria-label="Forward 15 seconds"
            >
              <SkipForward size={16} />
            </button>
            <Volume2 size={18} color="var(--text-secondary)" />
          </div>
        </div>
      </div>

      {/* Filters + Search */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
        <div className="tabs-scroll-wrap" style={{ maxWidth: '100%' }}>
          <div className="tabs-row">
            {SUBJECT_TABS.map((t) => (
              <button
                key={t}
                type="button"
                className={`tab-btn ${subjectTab === t ? 'active' : ''}`}
                onClick={() => setSubjectTab(t)}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div style={{ position: 'relative', minWidth: 230, flex: '0 1 280px' }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="search"
            className="input-field"
            style={{ paddingLeft: 36, paddingTop: 9, paddingBottom: 9 }}
            placeholder="Search episodes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Recently Played */}
      {recentEpisodes.length > 0 && subjectTab === 'All' && !search && (
        <section style={{ marginBottom: 22 }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: 10 }}>Recently Played</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 12 }}>
            {recentEpisodes.map((ep) => (
              <button
                key={ep.id}
                type="button"
                className="edu-card edu-card--interactive"
                style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 12, textAlign: 'left', cursor: 'pointer' }}
                onClick={() => selectEpisode(ep)}
              >
                <img src={images.icons.audioFile} alt="" style={{ width: 34, height: 34, objectFit: 'contain' }} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 800, fontSize: '0.86rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ep.title}</div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{ep.subject} • {ep.durationLabel}</div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Episode Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 16 }}>
        {filtered.length === 0 ? (
          <div className="edu-card" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
            No podcasts match your selection.
          </div>
        ) : (
          filtered.map((ep) => {
            const isSaved = savedIds.includes(ep.id);
            const active = activeId === ep.id;
            return (
              <div
                key={ep.id}
                className="edu-card edu-card--interactive"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  borderColor: active ? 'var(--color-lavender-deep)' : undefined,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div
                    style={{
                      width: 54,
                      height: 54,
                      borderRadius: 14,
                      background: ep.artBg,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <img src={images.icons.audioHeadphones} alt="" style={{ width: 32, height: 32, objectFit: 'contain' }} />
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <span className="badge badge-blue">{ep.subject}</span>
                    <h3 style={{ fontSize: '0.96rem', fontWeight: 800, marginTop: 4 }}>{ep.title}</h3>
                  </div>
                </div>

                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{ep.summary}</p>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', gap: 8 }}>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => selectEpisode(ep)}>
                    {active && isPlaying ? <Pause size={14} /> : <Play size={14} />}
                    {ep.durationLabel}
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${isSaved ? 'btn-lavender' : 'btn-outline'}`}
                    onClick={() => toggleSave(ep.id)}
                    aria-label={isSaved ? 'Remove from saved' : 'Save podcast'}
                  >
                    <Bookmark size={14} fill={isSaved ? 'currentColor' : 'none'} />
                    {isSaved ? 'Saved' : 'Save'}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
