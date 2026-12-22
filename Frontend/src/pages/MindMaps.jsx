import { useMemo, useState } from 'react';
import { GitFork, Plus, Search } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Modal from '../components/common/Modal';
import { mindMapsData } from '../data/mockData';
import { images } from '../assets/images';

const SUBJECT_TABS = ['All', 'Operating Systems', 'DBMS', 'Computer Networks', 'Java', 'Software Engineering'];

export default function MindMaps() {
  const [maps, setMaps] = useState([
    ...mindMapsData.map((m, idx) => ({ ...m, mine: idx === 0 })),
    {
      id: 'mm-java',
      title: 'Java Collections & Concurrency',
      subject: 'Java',
      nodesCount: 9,
      updated: 'Recently',
      mine: false,
      center: 'Java Core',
      branches: [
        { title: 'Collections', color: '#FFE0D2', children: ['List / Set / Map', 'HashMap Internals', 'Comparable'] },
        { title: 'Streams', color: '#D9C7F7', children: ['map & filter', 'Collectors', 'Lambdas'] },
        { title: 'Threads', color: '#C9F0E5', children: ['Runnable / Callable', 'Locks', 'ExecutorService'] },
      ],
    },
  ]);
  const [subject, setSubject] = useState('All');
  const [search, setSearch] = useState('');
  const [activeMapId, setActiveMapId] = useState(mindMapsData[0].id);
  const [recentIds, setRecentIds] = useState([mindMapsData[0].id]);
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState('DBMS');
  const [newBranch, setNewBranch] = useState('Core Concepts');

  const activeMap = maps.find((m) => m.id === activeMapId) || maps[0];

  const visibleMaps = useMemo(() => {
    return maps.filter((m) => {
      const matchSub = subject === 'All' || m.subject === subject;
      const matchQ =
        m.title.toLowerCase().includes(search.toLowerCase()) ||
        m.subject.toLowerCase().includes(search.toLowerCase());
      return matchSub && matchQ;
    });
  }, [maps, subject, search]);

  const myMaps = visibleMaps.filter((m) => m.mine);
  const recommendedMaps = visibleMaps.filter((m) => !m.mine);

  const openMap = (mm) => {
    setActiveMapId(mm.id);
    setRecentIds((prev) => [mm.id, ...prev.filter((id) => id !== mm.id)].slice(0, 3));
  };

  const handleCreate = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const created = {
      id: `mm-${Date.now()}`,
      title: newTitle.trim(),
      subject: newSubject,
      nodesCount: 6,
      updated: 'Just now',
      mine: true,
      center: newTitle.trim(),
      branches: [
        { title: newBranch.trim() || 'Core Idea', color: '#D9C7F7', children: ['Definition', 'Example'] },
        { title: 'Exam Focus', color: '#C9F0E5', children: ['Key Rules', 'Edge Cases'] },
      ],
    };
    setMaps((prev) => [created, ...prev]);
    openMap(created);
    setNewTitle('');
    setCreateOpen(false);
  };

  const renderMapCard = (mm) => (
    <div
      key={mm.id}
      className="edu-card edu-card--interactive"
      style={{
        borderColor: mm.id === activeMap.id ? 'var(--color-lavender-deep)' : undefined,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="badge badge-blue">{mm.subject}</span>
        <GitFork size={16} color="var(--color-lavender-deep)" />
      </div>
      {/* Mini connected-node preview */}
      <div
        style={{
          background: 'var(--bg-surface-alt)',
          borderRadius: 12,
          padding: 12,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 6,
        }}
      >
        <div style={{ padding: '3px 10px', borderRadius: 999, background: 'var(--color-deep-navy)', color: '#fff', fontSize: '0.7rem', fontWeight: 700 }}>
          {mm.center}
        </div>
        <div style={{ width: 2, height: 10, background: 'var(--border-strong)' }} />
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
          {mm.branches.slice(0, 3).map((b) => (
            <span key={b.title} style={{ padding: '2px 8px', borderRadius: 999, background: b.color, color: '#24234A', fontSize: '0.68rem', fontWeight: 700 }}>
              {b.title}
            </span>
          ))}
        </div>
      </div>
      <h3 style={{ fontSize: '0.98rem', fontWeight: 800 }}>{mm.title}</h3>
      <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
        {mm.nodesCount} nodes • {mm.updated}
      </span>
      <button type="button" className="btn btn-outline btn-sm" style={{ marginTop: 'auto' }} onClick={() => openMap(mm)}>
        Open Diagram
      </button>
    </div>
  );

  return (
    <div>
      {/* Title only — no explanatory description below title */}
      <PageHeader
        section="Learning Tools"
        title="Mind Maps"
        actions={
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setCreateOpen(true)}>
            <Plus size={15} /> Create Mind Map
          </button>
        }
      />

      {/* Connected-Node Mind Map Preview */}
      <div className="edu-card edu-card--lavender" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img src={images.icons.networkTopology} alt="" style={{ width: 34, height: 34, objectFit: 'contain' }} />
            <div>
              <span className="badge badge-navy">{activeMap.subject}</span>
              <h2 style={{ fontSize: '1.18rem', fontWeight: 900, marginTop: 4 }}>{activeMap.title}</h2>
            </div>
          </div>
          <span className="badge badge-mint">{activeMap.nodesCount} Nodes</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              padding: '12px 24px',
              borderRadius: 'var(--radius-full)',
              background: 'var(--color-deep-navy)',
              color: '#FFFFFF',
              fontWeight: 900,
              fontSize: '0.98rem',
              boxShadow: 'var(--shadow-md)',
            }}
          >
            {activeMap.center}
          </div>
          <div style={{ width: 2, height: 18, background: 'var(--border-strong)' }} />
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: 14,
              width: '100%',
            }}
          >
            {activeMap.branches.map((branch) => (
              <div
                key={branch.title}
                style={{
                  background: 'var(--bg-surface)',
                  border: `2px solid ${branch.color}`,
                  borderRadius: 'var(--radius-lg)',
                  padding: 14,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div
                  style={{
                    padding: '5px 12px',
                    borderRadius: 'var(--radius-full)',
                    background: branch.color,
                    color: 'var(--color-deep-navy)',
                    fontWeight: 800,
                    fontSize: '0.84rem',
                    alignSelf: 'flex-start',
                  }}
                >
                  {branch.title}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, paddingLeft: 10, borderLeft: `2px dashed ${branch.color}` }}>
                  {branch.children.map((ch) => (
                    <div
                      key={ch}
                      style={{
                        padding: '6px 10px',
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--bg-surface-alt)',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                      }}
                    >
                      {ch}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 18 }}>
        <div className="tabs-scroll-wrap" style={{ maxWidth: '100%' }}>
          <div className="tabs-row">
            {SUBJECT_TABS.map((s) => (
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
        </div>

        <div style={{ position: 'relative', minWidth: 220, flex: '0 1 280px' }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="search"
            className="input-field"
            style={{ paddingLeft: 36, paddingTop: 9, paddingBottom: 9 }}
            placeholder="Search mind maps..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Recently Accessed */}
      {recentIds.length > 0 && !search && subject === 'All' && (
        <section style={{ marginBottom: 22 }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: 10 }}>Recently Accessed</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12 }}>
            {recentIds.map((id) => maps.find((m) => m.id === id)).filter(Boolean).map((mm) => (
              <button
                key={mm.id}
                type="button"
                className="edu-card edu-card--interactive"
                style={{ padding: 12, textAlign: 'left', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10 }}
                onClick={() => openMap(mm)}
              >
                <GitFork size={16} color="var(--color-lavender-deep)" />
                <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>{mm.title}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {myMaps.length > 0 && (
        <section style={{ marginBottom: 22 }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: 12 }}>My Mind Maps</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 }}>
            {myMaps.map(renderMapCard)}
          </div>
        </section>
      )}

      {recommendedMaps.length > 0 && (
        <section>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: 12 }}>Recommended Mind Maps</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 }}>
            {recommendedMaps.map(renderMapCard)}
          </div>
        </section>
      )}

      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Create Mind Map">
        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Central Topic Title</label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g., Java Exception Hierarchy"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Subject</label>
            <select className="select-field" value={newSubject} onChange={(e) => setNewSubject(e.target.value)}>
              <option>Java</option>
              <option>DBMS</option>
              <option>Computer Networks</option>
              <option>Software Engineering</option>
              <option>Operating Systems</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Primary Branch</label>
            <input
              type="text"
              className="input-field"
              value={newBranch}
              onChange={(e) => setNewBranch(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary">Create Mind Map</button>
        </form>
      </Modal>
    </div>
  );
}
