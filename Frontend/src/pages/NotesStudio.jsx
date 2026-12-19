import { useState } from 'react';
import { Bold, Italic, List, Plus, Sparkles } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import { notesData } from '../data/mockData';
import { images } from '../assets/images';

export default function NotesStudio() {
  const [notes, setNotes] = useState(notesData);
  const [activeNoteId, setActiveNoteId] = useState(notesData[0].id);

  const activeNote = notes.find((n) => n.id === activeNoteId) || notes[0];

  const updateNoteContent = (newContent) => {
    setNotes((prev) =>
      prev.map((n) =>
        n.id === activeNote.id ? { ...n, content: newContent, updated: 'Just now' } : n
      )
    );
  };

  const createNewNote = () => {
    const created = {
      id: `note-${Date.now()}`,
      title: `Untitled Study Note #${notes.length + 1}`,
      subject: 'Data Structures',
      updated: 'Just now',
      content: 'Start writing your structured summary, edge cases, and exam notes here...',
      keyPoints: ['Break problem into base case + recurrence', 'Verify time and space complexity'],
      formulas: ['T(n) = 2T(n/2) + O(n) => O(n log n)'],
    };
    setNotes((prev) => [created, ...prev]);
    setActiveNoteId(created.id);
  };

  return (
    <div>
      <PageHeader
        section="Study Tools"
        title="Notes Studio"
        actions={
          <button type="button" className="btn btn-primary btn-sm" onClick={createNewNote}>
            <Plus size={15} /> New Note
          </button>
        }
      />

      <div style={{ display: 'grid', gridTemplateColumns: '260px minmax(0, 1.3fr) 290px', gap: 18 }}>
        {/* Notes Sidebar */}
        <div className="edu-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <img src={images.doodles.notebook} alt="" style={{ width: 28, height: 28, objectFit: 'contain' }} />
            <h2 style={{ fontSize: '1rem', fontWeight: 800 }}>Subject Notes</h2>
          </div>

          {notes.map((note) => (
            <button
              key={note.id}
              type="button"
              onClick={() => setActiveNoteId(note.id)}
              style={{
                textAlign: 'left',
                padding: '10px 12px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-color)',
                background:
                  note.id === activeNote.id ? 'var(--color-lavender)' : 'var(--bg-surface-alt)',
                color: note.id === activeNote.id ? 'var(--color-deep-navy)' : 'var(--text-primary)',
                cursor: 'pointer',
              }}
            >
              <div style={{ fontWeight: 800, fontSize: '0.86rem' }}>{note.title}</div>
              <div style={{ fontSize: '0.73rem', opacity: 0.78, marginTop: 2 }}>
                {note.subject} • {note.updated}
              </div>
            </button>
          ))}
        </div>

        {/* Rich-Text Editor Appearance */}
        <div className="edu-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <div>
              <span className="badge badge-blue">{activeNote.subject}</span>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 900, marginTop: 6 }}>{activeNote.title}</h2>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                className="icon-btn"
                title="Bold"
                onClick={() => updateNoteContent(`${activeNote.content}\n**Key Concept:** `)}
              >
                <Bold size={15} />
              </button>
              <button
                type="button"
                className="icon-btn"
                title="Italic"
                onClick={() => updateNoteContent(`${activeNote.content}\n*Note:* `)}
              >
                <Italic size={15} />
              </button>
              <button
                type="button"
                className="icon-btn"
                title="Bullet point"
                onClick={() => updateNoteContent(`${activeNote.content}\n• `)}
              >
                <List size={15} />
              </button>
            </div>
          </div>

          <textarea
            className="textarea-field"
            rows={13}
            value={activeNote.content}
            onChange={(e) => updateNoteContent(e.target.value)}
            style={{ lineHeight: 1.7, resize: 'vertical' }}
            aria-label="Note editor"
          />

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            <span>Saved locally • Last edited {activeNote.updated}</span>
            <span className="badge badge-mint"><Sparkles size={12} /> AI Summary Ready</span>
          </div>
        </div>

        {/* Summary, Key Points & Formulas */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="edu-card edu-card--peach">
            <h3 style={{ fontSize: '0.98rem', fontWeight: 800, marginBottom: 8 }}>
              Key Revision Points
            </h3>
            <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.84rem' }}>
              {activeNote.keyPoints.map((kp, idx) => (
                <li key={idx}>{kp}</li>
              ))}
            </ul>
          </div>

          <div className="edu-card edu-card--blue">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <img src={images.doodles.lightbulb} alt="" style={{ width: 22, height: 22, objectFit: 'contain' }} />
              <h3 style={{ fontSize: '0.98rem', fontWeight: 800 }}>Important Formulas</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {activeNote.formulas.map((f, idx) => (
                <code
                  key={idx}
                  style={{
                    padding: '8px 10px',
                    borderRadius: 10,
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-color)',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                  }}
                >
                  {f}
                </code>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
