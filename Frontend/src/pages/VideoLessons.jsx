import { useState } from 'react';
import { Play, Pause, Search, Volume2, Maximize2 } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import { videoLessonsData } from '../data/mockData';

const subjectFilters = ['All', 'Operating Systems', 'DBMS', 'Data Structures', 'Computer Networks', 'Software Engineering'];

export default function VideoLessons() {
  const [subject, setSubject] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedVideo, setSelectedVideo] = useState(videoLessonsData[0]);
  const [playing, setPlaying] = useState(false);

  const filtered = videoLessonsData.filter((v) => {
    const matchSub = subject === 'All' || v.subject === subject;
    const matchQ = v.title.toLowerCase().includes(search.toLowerCase());
    return matchSub && matchQ;
  });

  return (
    <div>
      <PageHeader
        section="Study Tools"
        title="Video Lessons"
      />

      {/* Video Player Mockup */}
      <div className="edu-card" style={{ marginBottom: 22 }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.45fr) minmax(260px, 0.9fr)',
            gap: 18,
            alignItems: 'center',
          }}
        >
          <div
            style={{
              borderRadius: 'var(--radius-lg)',
              background: selectedVideo.thumbBg,
              minHeight: 240,
              padding: 24,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              border: '1px solid var(--border-color)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className="badge badge-navy">{selectedVideo.subject}</span>
              <span className="badge badge-lavender">{selectedVideo.duration}</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              <img
                src={selectedVideo.icon}
                alt={selectedVideo.title}
                className="illustration-contain"
                style={{ width: 82, height: 82 }}
              />
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setPlaying((p) => !p)}
              >
                {playing ? <Pause size={16} /> : <Play size={16} />}
                {playing ? 'Pause Lecture Preview' : 'Play Lecture Preview'}
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <div className="progress-track" style={{ flex: 1 }}>
                <div
                  className="progress-fill"
                  style={{ width: playing ? '62%' : '28%', background: 'var(--color-deep-navy)' }}
                />
              </div>
              <Volume2 size={16} color="var(--color-deep-navy)" />
              <Maximize2 size={16} color="var(--color-deep-navy)" />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span className="badge badge-mint" style={{ alignSelf: 'flex-start' }}>
              {selectedVideo.level} Level
            </span>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 900 }}>{selectedVideo.title}</h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              Instructor: <strong>{selectedVideo.instructor}</strong> • {selectedVideo.views}
            </p>
          </div>
        </div>
      </div>

      {/* Filters & Search */}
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
        <div className="tabs-row">
          {subjectFilters.map((s) => (
            <button
              key={s}
              type="button"
              className={`tab-btn ${subject === s ? 'active' : ''}`}
              onClick={() => setSubject(s)}
            >
              {s}
            </button>
          ))}
        </div>

        <div style={{ position: 'relative', minWidth: 250 }}>
          <Search
            size={16}
            style={{
              position: 'absolute',
              left: 12,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)',
            }}
          />
          <input
            type="search"
            className="input-field"
            style={{ paddingLeft: 36 }}
            placeholder="Search video lessons..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Video Gallery */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(265px, 1fr))',
          gap: 16,
        }}
      >
        {filtered.map((vid) => (
          <div
            key={vid.id}
            className="edu-card edu-card--interactive"
            style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10, cursor: 'pointer' }}
            onClick={() => {
              setSelectedVideo(vid);
              setPlaying(true);
            }}
          >
            <div
              style={{
                borderRadius: 'var(--radius-md)',
                background: vid.thumbBg,
                height: 128,
                padding: 12,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                {vid.recommended && <span className="badge badge-navy">Recommended</span>}
                <span className="badge badge-lavender" style={{ marginLeft: 'auto' }}>{vid.duration}</span>
              </div>
              <img
                src={vid.icon}
                alt={vid.title}
                className="illustration-contain"
                style={{ width: 54, height: 54, margin: '0 auto' }}
              />
            </div>

            <h3 style={{ fontSize: '0.96rem', fontWeight: 800 }}>{vid.title}</h3>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {vid.subject} • {vid.instructor}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
