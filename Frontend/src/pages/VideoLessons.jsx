import { useState } from 'react';
import { ExternalLink, Play, Search } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import { images } from '../assets/images';

// Clearly identified sample recommendations until RAG-based YouTube retrieval is connected.
const sampleYouTubeVideos = [
  {
    id: 'yt-1',
    title: 'Java Collections Framework & HashMap Internals',
    channel: 'Engineering Simplified (Sample)',
    subject: 'Java',
    duration: '18:24',
    thumbBg: 'linear-gradient(135deg, #FFE0D2, #FFF8EF)',
    icon: images.icons.codeFile,
    url: 'https://www.youtube.com/results?search_query=Java+Collections+HashMap+internals',
  },
  {
    id: 'yt-2',
    title: 'Database Normalization: 1NF, 2NF, 3NF & BCNF',
    channel: 'Core CS Lectures (Sample)',
    subject: 'DBMS',
    duration: '15:40',
    thumbBg: 'linear-gradient(135deg, #D9C7F7, #EFE6FD)',
    icon: images.icons.database,
    url: 'https://www.youtube.com/results?search_query=DBMS+normalization+3NF+BCNF',
  },
  {
    id: 'yt-3',
    title: 'TCP 3-Way Handshake & Congestion Control',
    channel: 'Packet Academy (Sample)',
    subject: 'Computer Networks',
    duration: '12:15',
    thumbBg: 'linear-gradient(135deg, #B7D8F7, #E8F3FD)',
    icon: images.icons.networkTopology,
    url: 'https://www.youtube.com/results?search_query=TCP+3+way+handshake+congestion+control',
  },
  {
    id: 'yt-4',
    title: 'UML Class & Sequence Diagrams Walkthrough',
    channel: 'Software Design Studio (Sample)',
    subject: 'Software Engineering',
    duration: '14:08',
    thumbBg: 'linear-gradient(135deg, #C9F0E5, #EBFBF6)',
    icon: images.doodles.presentationBoard,
    url: 'https://www.youtube.com/results?search_query=UML+class+sequence+diagrams',
  },
  {
    id: 'yt-5',
    title: 'Python Generators, Decorators & Async Basics',
    channel: 'DevTrack Tutorials (Sample)',
    subject: 'Python',
    duration: '16:50',
    thumbBg: 'linear-gradient(135deg, #B7D8F7, #C9F0E5)',
    icon: images.icons.programmingLaptop,
    url: 'https://www.youtube.com/results?search_query=Python+generators+decorators+async',
  },
  {
    id: 'yt-6',
    title: 'AWS Core Services: IAM, EC2, S3 & VPC',
    channel: 'Cloud Essentials (Sample)',
    subject: 'AWS',
    duration: '21:10',
    thumbBg: 'linear-gradient(135deg, #FFE0D2, #D9C7F7)',
    icon: images.icons.cloudUpload,
    url: 'https://www.youtube.com/results?search_query=AWS+IAM+EC2+S3+VPC+tutorial',
  },
];

// Connected to future JSON2Video generation pipeline (empty until real videos are generated).
const myGeneratedVideos = [];

export default function VideoLessons() {
  const [activeTab, setActiveTab] = useState('youtube');
  const [search, setSearch] = useState('');

  const filteredYouTube = sampleYouTubeVideos.filter(
    (v) =>
      v.title.toLowerCase().includes(search.toLowerCase()) ||
      v.subject.toLowerCase().includes(search.toLowerCase()) ||
      v.channel.toLowerCase().includes(search.toLowerCase())
  );

  const filteredMyVideos = myGeneratedVideos.filter(
    (v) =>
      v.title.toLowerCase().includes(search.toLowerCase()) ||
      v.subject.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <PageHeader section="Learning Tools" title="Video Lessons" />

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          marginBottom: 20,
        }}
      >
        {/* Exactly two primary tabs */}
        <div className="tabs-row" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'my'}
            className={`tab-btn ${activeTab === 'my' ? 'active' : ''}`}
            onClick={() => setActiveTab('my')}
          >
            My Videos
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'youtube'}
            className={`tab-btn ${activeTab === 'youtube' ? 'active' : ''}`}
            onClick={() => setActiveTab('youtube')}
          >
            YouTube Videos
          </button>
        </div>

        <div style={{ position: 'relative', minWidth: 240, flex: '0 1 300px' }}>
          <Search
            size={15}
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
            style={{ paddingLeft: 36, paddingTop: 9, paddingBottom: 9 }}
            placeholder="Search videos..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {activeTab === 'my' ? (
        filteredMyVideos.length === 0 ? (
          <div
            className="edu-card"
            style={{
              padding: 44,
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <img
              src={images.icons.videoFile}
              alt=""
              className="illustration-contain"
              style={{ width: 64, height: 64 }}
            />
            <h2 style={{ fontSize: '1.08rem', fontWeight: 800 }}>No generated videos yet</h2>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', maxWidth: 400 }}>
              Generated lesson videos will appear here once video rendering is connected.
            </p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 18 }}>
            {filteredMyVideos.map((vid) => (
              <div key={vid.id} className="edu-card edu-card--interactive" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div
                  style={{
                    borderRadius: 'var(--radius-md)',
                    background: vid.thumbBg,
                    height: 150,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                  }}
                >
                  <img src={vid.icon} alt="" style={{ width: 58, height: 58, objectFit: 'contain' }} />
                  <span className="badge badge-navy" style={{ position: 'absolute', bottom: 10, right: 10 }}>
                    {vid.duration}
                  </span>
                </div>
                <h3 style={{ fontSize: '0.96rem', fontWeight: 800 }}>{vid.title}</h3>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{vid.subject}</div>
                <button type="button" className="btn btn-primary btn-sm" style={{ marginTop: 'auto' }}>
                  <Play size={14} /> Play
                </button>
              </div>
            ))}
          </div>
        )
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            Showing sample recommendations pending YouTube retrieval integration.
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 18 }}>
            {filteredYouTube.map((vid) => (
              <div
                key={vid.id}
                className="edu-card edu-card--interactive"
                style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}
              >
                <div
                  style={{
                    borderRadius: 'var(--radius-md)',
                    background: vid.thumbBg,
                    height: 148,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                  }}
                >
                  <img src={vid.icon} alt="" className="illustration-contain" style={{ width: 56, height: 56 }} />
                  <span className="badge badge-navy" style={{ position: 'absolute', bottom: 10, right: 10 }}>
                    {vid.duration}
                  </span>
                </div>

                <h3 style={{ fontSize: '0.96rem', fontWeight: 800, lineHeight: 1.35 }}>{vid.title}</h3>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{vid.channel}</div>

                <a
                  href={vid.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline btn-sm"
                  style={{ marginTop: 'auto' }}
                >
                  <ExternalLink size={14} /> Watch
                </a>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
