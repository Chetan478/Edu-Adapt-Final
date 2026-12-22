import { useMemo, useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, Layers, Plus, RotateCw, Search, AlertCircle } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Modal from '../components/common/Modal';
import { flashcardDecksData } from '../data/mockData';
import { images } from '../assets/images';

const SUBJECT_FILTERS = ['All', 'DBMS', 'Java', 'Computer Networks', 'Operating Systems', 'Data Structures'];

export default function Flashcards() {
  const [decks, setDecks] = useState([
    ...flashcardDecksData.map((d, i) => ({
      ...d,
      mine: i === 0,
      lastStudied: i === 0 ? 'Today' : i === 1 ? 'Yesterday' : '3 days ago',
      statusMap: {},
    })),
    {
      id: 'deck-java',
      title: 'Java OOP & Collections',
      subject: 'Java',
      mastered: 2,
      total: 3,
      mine: true,
      lastStudied: 'Today',
      category: 'Exam Revision',
      statusMap: {},
      cards: [
        { front: 'Why override hashCode() when overriding equals()?', back: 'Hash-based collections (HashMap/HashSet) place equal objects in the same bucket using hashCode().' },
        { front: 'Difference between String, StringBuilder, and StringBuffer?', back: 'String is immutable; StringBuilder is mutable (non-synchronized, fast); StringBuffer is mutable and thread-safe.' },
        { front: 'What is dynamic method dispatch?', back: 'Resolving an overridden method call at runtime based on the actual object type on the heap.' },
      ],
    },
  ]);

  const [subjectFilter, setSubjectFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [activeDeckId, setActiveDeckId] = useState(flashcardDecksData[0].id);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState('DBMS');
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');

  const activeDeck = decks.find((d) => d.id === activeDeckId) || decks[0];
  const currentCard = activeDeck.cards[cardIndex] || activeDeck.cards[0];

  const visibleDecks = useMemo(() => {
    return decks.filter((d) => {
      const matchSub = subjectFilter === 'All' || d.subject === subjectFilter;
      const matchQ =
        d.title.toLowerCase().includes(search.toLowerCase()) ||
        d.subject.toLowerCase().includes(search.toLowerCase());
      return matchSub && matchQ;
    });
  }, [decks, subjectFilter, search]);

  const myDecks = visibleDecks.filter((d) => d.mine);
  const recommendedDecks = visibleDecks.filter((d) => !d.mine);

  const selectDeck = (deckId) => {
    setActiveDeckId(deckId);
    setCardIndex(0);
    setFlipped(false);
    setDecks((prev) =>
      prev.map((d) => (d.id === deckId ? { ...d, lastStudied: 'Just now' } : d))
    );
  };

  const markCard = (status) => {
    setDecks((prev) =>
      prev.map((d) => {
        if (d.id !== activeDeck.id) return d;
        const nextMap = { ...(d.statusMap || {}), [cardIndex]: status };
        const knownCount = Object.values(nextMap).filter((v) => v === 'known').length;
        return {
          ...d,
          statusMap: nextMap,
          mastered: Math.min(d.total, Math.max(knownCount, status === 'known' ? d.mastered : d.mastered)),
          lastStudied: 'Just now',
        };
      })
    );
    setFlipped(false);
    setCardIndex((i) => (i + 1) % activeDeck.cards.length);
  };

  const handleCreateDeck = (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newFront.trim() || !newBack.trim()) return;
    const created = {
      id: `deck-${Date.now()}`,
      title: newTitle.trim(),
      subject: newSubject,
      mastered: 0,
      total: 1,
      mine: true,
      lastStudied: 'Just now',
      category: 'My Deck',
      statusMap: {},
      cards: [{ front: newFront.trim(), back: newBack.trim() }],
    };
    setDecks((prev) => [created, ...prev]);
    selectDeck(created.id);
    setNewTitle('');
    setNewFront('');
    setNewBack('');
    setCreateOpen(false);
  };

  const cardStatus = activeDeck.statusMap?.[cardIndex];
  const progressPct = Math.round(((cardIndex + 1) / activeDeck.cards.length) * 100);

  const renderDeckCard = (deck) => {
    const pct = Math.min(100, Math.round((deck.mastered / Math.max(1, deck.total)) * 100));
    return (
      <div
        key={deck.id}
        className="edu-card edu-card--interactive"
        style={{
          borderColor: deck.id === activeDeck.id ? 'var(--color-lavender-deep)' : undefined,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="badge badge-blue">{deck.subject}</span>
          <Layers size={16} color="var(--color-lavender-deep)" />
        </div>
        <h3 style={{ fontSize: '0.98rem', fontWeight: 800 }}>{deck.title}</h3>
        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
          {deck.cards.length} cards • Last studied {deck.lastStudied}
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${pct}%`, background: 'var(--color-lavender-deep)' }} />
        </div>
        <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
          {pct}% progress
        </div>
        <button type="button" className="btn btn-outline btn-sm" style={{ marginTop: 'auto' }} onClick={() => selectDeck(deck.id)}>
          Study Deck
        </button>
      </div>
    );
  };

  return (
    <div>
      {/* Title only — no explanatory description below title */}
      <PageHeader
        section="Learning Tools"
        title="Flashcards"
        actions={
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setCreateOpen(true)}>
            <Plus size={15} /> Create Flashcards
          </button>
        }
      />

      {/* Study Interface */}
      <div className="edu-card edu-card--lavender" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img src={images.doodles.notebook} alt="" style={{ width: 32, height: 32, objectFit: 'contain' }} />
            <div>
              <span className="badge badge-navy">{activeDeck.subject}</span>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 900, marginTop: 4 }}>{activeDeck.title}</h2>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {cardStatus && (
              <span className={`badge ${cardStatus === 'known' ? 'badge-mint' : 'badge-peach'}`}>
                {cardStatus === 'known' ? 'Known' : 'Needs Revision'}
              </span>
            )}
            <span className="badge badge-mint">
              Card {cardIndex + 1} / {activeDeck.cards.length}
            </span>
          </div>
        </div>

        <div className="progress-track" style={{ marginBottom: 16 }}>
          <div className="progress-fill" style={{ width: `${progressPct}%`, background: 'var(--color-deep-navy)' }} />
        </div>

        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          style={{
            width: '100%',
            minHeight: 185,
            borderRadius: 'var(--radius-lg)',
            border: '2px solid var(--border-strong)',
            background: flipped ? 'var(--color-deep-navy)' : 'var(--bg-surface)',
            color: flipped ? '#FFFFFF' : 'var(--text-primary)',
            padding: 26,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            cursor: 'pointer',
            textAlign: 'center',
            transition: 'all 0.22s ease',
          }}
        >
          <span className={`badge ${flipped ? 'badge-mint' : 'badge-lavender'}`}>
            {flipped ? 'Answer' : 'Front'}
          </span>
          <p style={{ fontSize: '1.1rem', fontWeight: 800, maxWidth: 640 }}>
            {flipped ? currentCard.back : currentCard.front}
          </p>
        </button>

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginTop: 16 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setFlipped(false);
                setCardIndex((i) => (i - 1 + activeDeck.cards.length) % activeDeck.cards.length);
              }}
            >
              <ChevronLeft size={15} /> Previous
            </button>
            <button type="button" className="btn btn-lavender btn-sm" onClick={() => setFlipped((f) => !f)}>
              <RotateCw size={14} /> Flip
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setFlipped(false);
                setCardIndex((i) => (i + 1) % activeDeck.cards.length);
              }}
            >
              Next <ChevronRight size={15} />
            </button>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-outline btn-sm" style={{ borderColor: '#E59A6C' }} onClick={() => markCard('revision')}>
              <AlertCircle size={14} color="#D8653A" /> Needs Revision
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => markCard('known')}>
              <CheckCircle2 size={14} /> Known
            </button>
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 18 }}>
        <div className="tabs-scroll-wrap" style={{ maxWidth: '100%' }}>
          <div className="tabs-row">
            {SUBJECT_FILTERS.map((s) => (
              <button
                key={s}
                type="button"
                className={`tab-btn ${subjectFilter === s ? 'active' : ''}`}
                onClick={() => setSubjectFilter(s)}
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
            placeholder="Search decks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {myDecks.length > 0 && (
        <section style={{ marginBottom: 22 }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: 12 }}>My Flashcard Decks</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 }}>
            {myDecks.map(renderDeckCard)}
          </div>
        </section>
      )}

      {recommendedDecks.length > 0 && (
        <section>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: 12 }}>Recommended Decks</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 }}>
            {recommendedDecks.map(renderDeckCard)}
          </div>
        </section>
      )}

      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Create Flashcard Deck">
        <form onSubmit={handleCreateDeck} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Deck Title</label>
            <input type="text" className="input-field" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="e.g., SQL Joins Recall" required />
          </div>
          <div className="form-group">
            <label className="form-label">Subject</label>
            <select className="select-field" value={newSubject} onChange={(e) => setNewSubject(e.target.value)}>
              <option>DBMS</option>
              <option>Java</option>
              <option>Computer Networks</option>
              <option>Software Engineering</option>
              <option>Operating Systems</option>
              <option>Data Structures</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">First Card Front (Question)</label>
            <input type="text" className="input-field" value={newFront} onChange={(e) => setNewFront(e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">First Card Back (Answer)</label>
            <textarea className="textarea-field" rows={3} value={newBack} onChange={(e) => setNewBack(e.target.value)} required />
          </div>
          <button type="submit" className="btn btn-primary">Create Deck</button>
        </form>
      </Modal>
    </div>
  );
}
