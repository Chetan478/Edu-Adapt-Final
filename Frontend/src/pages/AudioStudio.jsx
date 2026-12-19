import { useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, Sparkles } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import { audioTracksData } from '../data/mockData';
import { images } from '../assets/images';

const voices = [
  { id: 'aria', name: 'Aria', style: 'Warm Academic', lang: 'English (US)', badge: 'badge-lavender' },
  { id: 'liam', name: 'Liam', style: 'Clear Mentor', lang: 'English (UK)', badge: 'badge-blue' },
  { id: 'maya', name: 'Maya', style: 'Storyteller', lang: 'English (IN)', badge: 'badge-mint' },
];

export default function AudioStudio() {
  const [topic, setTopic] = useState('Deadlock Prevention & Banker’s Algorithm');
  const [language, setLanguage] = useState('English');
  const [selectedVoice, setSelectedVoice] = useState('aria');
  const [tracks, setTracks] = useState(audioTracksData);
  const [activeTrack, setActiveTrack] = useState(audioTracksData[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(38);

  const handleGenerate = (e) => {
    e.preventDefault();
    if (!topic.trim()) return;
    const voiceObj = voices.find((v) => v.id === selectedVoice) || voices[0];
    const created = {
      id: `aud-${Date.now()}`,
      title: topic.trim(),
      subject: 'Custom AI Audio',
      language,
      voice: `${voiceObj.name} (${voiceObj.style})`,
      duration: '06:18',
      date: 'Just now',
    };
    setTracks((prev) => [created, ...prev]);
    setActiveTrack(created);
    setIsPlaying(true);
    setProgress(12);
  };

  return (
    <div>
      <PageHeader
        section="Study Tools"
        title="AI Audio Studio"
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.15fr) minmax(280px, 0.85fr)', gap: 20 }}>
        {/* Creation Workspace */}
        <div className="edu-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <img
              src={images.icons.audioHeadphones}
              alt="Audio Studio"
              className="illustration-contain"
              style={{ width: 46, height: 46 }}
            />
            <div>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Create Study Audio</h2>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Frontend studio mockup • Simulated voice synthesis
              </span>
            </div>
          </div>

          <form onSubmit={handleGenerate} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Topic or Paste Short Notes</label>
              <textarea
                className="textarea-field"
                rows={3}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Enter any computer science topic..."
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Audio Language</label>
              <select
                className="select-field"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                <option>English</option>
                <option>English (Indian)</option>
                <option>Hindi</option>
                <option>Spanish</option>
              </select>
            </div>

            <div className="form-group">
              <span className="form-label">Select Narrator Voice</span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
                {voices.map((v) => {
                  const active = selectedVoice === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVoice(v.id)}
                      style={{
                        textAlign: 'left',
                        padding: 12,
                        borderRadius: 'var(--radius-md)',
                        border: active ? '2px solid var(--color-deep-navy)' : '1px solid var(--border-color)',
                        background: active ? 'var(--color-lavender-soft)' : 'var(--bg-surface-alt)',
                        color: 'var(--text-primary)',
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                        <strong>{v.name}</strong>
                        <span className={`badge ${v.badge}`}>{v.lang}</span>
                      </div>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{v.style}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button type="submit" className="btn btn-primary">
              <Sparkles size={16} /> Generate Study Audio (Preview)
            </button>
          </form>
        </div>

        {/* Player + History */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="edu-card edu-card--lavender">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <img
                src={images.icons.audioFile}
                alt=""
                className="illustration-contain"
                style={{ width: 44, height: 44 }}
              />
              <div style={{ minWidth: 0 }}>
                <span className="badge badge-navy" style={{ marginBottom: 4 }}>Now Playing</span>
                <h3 style={{ fontSize: '0.98rem', fontWeight: 800 }}>{activeTrack.title}</h3>
                <p style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                  {activeTrack.voice} • {activeTrack.language}
                </p>
              </div>
            </div>

            <input
              type="range"
              min={0}
              max={100}
              value={progress}
              onChange={(e) => setProgress(Number(e.target.value))}
              aria-label="Audio playback progress"
              style={{ width: '100%', accentColor: 'var(--color-deep-navy)' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', color: 'var(--text-secondary)', marginBottom: 12 }}>
              <span>02:24</span>
              <span>{activeTrack.duration}</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setProgress((p) => Math.max(0, p - 15))}
                aria-label="Rewind 15 seconds"
              >
                <SkipBack size={16} />
              </button>
              <button
                type="button"
                className="btn btn-primary"
                style={{ borderRadius: 'var(--radius-full)', padding: '10px 22px' }}
                onClick={() => setIsPlaying((p) => !p)}
              >
                {isPlaying ? <Pause size={17} /> : <Play size={17} />}
                {isPlaying ? 'Pause' : 'Play'}
              </button>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setProgress((p) => Math.min(100, p + 15))}
                aria-label="Forward 15 seconds"
              >
                <SkipForward size={16} />
              </button>
              <Volume2 size={18} color="var(--text-secondary)" />
            </div>
          </div>

          <div className="edu-card">
            <h2 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: 12 }}>Audio History</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {tracks.map((tr) => (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => {
                    setActiveTrack(tr);
                    setIsPlaying(true);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-color)',
                    background:
                      activeTrack.id === tr.id ? 'var(--color-lavender-soft)' : 'var(--bg-surface-alt)',
                    color: 'var(--text-primary)',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>{tr.title}</div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                      {tr.subject} • {tr.date}
                    </div>
                  </div>
                  <span className="badge badge-blue">{tr.duration}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
