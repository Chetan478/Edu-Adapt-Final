import { useState } from 'react';
import { GitBranch, Plus } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Modal from '../components/common/Modal';
import { mindMapsData } from '../data/mockData';

const subjectTabs = ['All', 'Operating Systems', 'DBMS', 'Computer Networks'];

export default function MindMaps() {
  const [maps, setMaps] = useState(mindMapsData);
  const [subject, setSubject] = useState('All');
  const [activeMapId, setActiveMapId] = useState(mindMapsData[0].id);
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState('Operating Systems');
  const [newBranch, setNewBranch] = useState('Core Concepts');

  const visibleMaps =
    subject === 'All' ? maps : maps.filter((m) => m.subject === subject);
  const activeMap = maps.find((m) => m.id === activeMapId) || maps[0];

  const handleCreate = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const created = {
      id: `mm-${Date.now()}`,
      title: newTitle.trim(),
      subject: newSubject,
      nodesCount: 6,
      updated: 'Just now',
      center: newTitle.trim(),
      branches: [
        { title: newBranch.trim() || 'Key Pillar', color: '#D9C7F7', children: ['Definition', 'Worked Example'] },
        { title: 'Exam Focus', color: '#C9F0E5', children: ['Formulas', 'Edge Cases'] },
      ],
    };
    setMaps((prev) => [created, ...prev]);
    setActiveMapId(created.id);
    setNewTitle('');
    setCreateOpen(false);
  };

  return (
    <div>
      <PageHeader
        section="Learning & Practice"
        title="Mind Maps"
        actions={
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setCreateOpen(true)}>
            <Plus size={15} /> Create Mind Map
          </button>
        }
      />

      {/* Connected-Node Mind Map Canvas Preview */}
      <div className="edu-card edu-card--lavender" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
          <div>
            <span className="badge badge-navy">{activeMap.subject}</span>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 900, marginTop: 4 }}>{activeMap.title}</h2>
          </div>
          <span className="badge badge-mint">{activeMap.nodesCount} Connected Nodes</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
          {/* Center Root Node */}
          <div
            style={{
              padding: '12px 24px',
              borderRadius: 'var(--radius-full)',
              background: 'var(--color-deep-navy)',
              color: '#FFFFFF',
              fontWeight: 900,
              fontSize: '1rem',
              boxShadow: 'var(--shadow-md)',
            }}
          >
            {activeMap.center}
          </div>

          {/* Branch Connectors */}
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
                    padding: '6px 12px',
                    borderRadius: 'var(--radius-full)',
                    background: branch.color,
                    color: 'var(--color-deep-navy)',
                    fontWeight: 800,
                    fontSize: '0.86rem',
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

      {/* Gallery */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
        <h2 style={{ fontSize: '1.12rem', fontWeight: 800 }}>Mind Map Gallery</h2>
        <div className="tabs-row">
          {subjectTabs.map((s) => (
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

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 }}>
        {visibleMaps.map((mm) => (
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
              <GitBranch size={17} color="var(--color-lavender-deep)" />
            </div>
            <h3 style={{ fontSize: '1rem', fontWeight: 800 }}>{mm.title}</h3>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {mm.nodesCount} nodes • Updated {mm.updated}
            </span>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setActiveMapId(mm.id)}
            >
              Preview Diagram
            </button>
          </div>
        ))}
      </div>

      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Create Mind Map">
        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Central Topic Title</label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g., Sorting Algorithms Overview"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Subject</label>
            <select
              className="select-field"
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value)}
            >
              <option>Operating Systems</option>
              <option>DBMS</option>
              <option>Computer Networks</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Primary Branch Label</label>
            <input
              type="text"
              className="input-field"
              value={newBranch}
              onChange={(e) => setNewBranch(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            Generate Mind Map Preview
          </button>
        </form>
      </Modal>
    </div>
  );
}
