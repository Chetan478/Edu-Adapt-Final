import { useState } from 'react';
import { RotateCw, ChevronLeft, ChevronRight, Layers } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import { flashcardDecksData } from '../data/mockData';

const categories = ['All', 'Exam Revision', 'Interview Prep', 'Quick Review', 'Coding Prep'];

export default function Flashcards() {
  const [cat, setCat] = useState('All');
  const [activeDeckId, setActiveDeckId] = useState(flashcardDecksData[0].id);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const visibleDecks =
    cat === 'All'
      ? flashcardDecksData
      : flashcardDecksData.filter((d) => d.category === cat);

  const activeDeck =
    flashcardDecksData.find((d) => d.id === activeDeckId) || flashcardDecksData[0];
  const currentCard = activeDeck.cards[cardIndex] || activeDeck.cards[0];

  const selectDeck = (deckId) => {
    setActiveDeckId(deckId);
    setCardIndex(0);
    setFlipped(false);
  };

  return (
    <div>
      <PageHeader
        section="Study Tools"
        title="Flashcards"
      />

      {/* Interactive Flip Card Workspace */}
      <div className="edu-card edu-card--lavender" style={{ marginBottom: 24 }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            marginBottom: 16,
          }}
        >
          <div>
            <span className="badge badge-navy">{activeDeck.subject}</span>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 900, marginTop: 4 }}>
              {activeDeck.title}
            </h2>
          </div>
          <span className="badge badge-mint">
            Card {cardIndex + 1} of {activeDeck.cards.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          style={{
            width: '100%',
            minHeight: 190,
            borderRadius: 'var(--radius-lg)',
            border: '2px solid var(--border-strong)',
            background: flipped ? 'var(--color-deep-navy)' : 'var(--bg-surface)',
            color: flipped ? '#FFFFFF' : 'var(--text-primary)',
            padding: 28,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            cursor: 'pointer',
            textAlign: 'center',
            transition: 'all 0.25s ease',
          }}
        >
          <span className={`badge ${flipped ? 'badge-mint' : 'badge-lavender'}`}>
            {flipped ? 'Answer / Explanation' : 'Question Prompt'}
          </span>
          <p style={{ fontSize: '1.12rem', fontWeight: 800, maxWidth: 620 }}>
            {flipped ? currentCard.back : currentCard.front}
          </p>
        </button>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 16 }}>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => {
              setFlipped(false);
              setCardIndex((i) => (i - 1 + activeDeck.cards.length) % activeDeck.cards.length);
            }}
          >
            <ChevronLeft size={16} /> Previous
          </button>
          <button
            type="button"
            className="btn btn-lavender btn-sm"
            onClick={() => setFlipped((f) => !f)}
          >
            <RotateCw size={15} /> Flip Card
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              setFlipped(false);
              setCardIndex((i) => (i + 1) % activeDeck.cards.length);
            }}
          >
            Next <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Category Filter + Deck Gallery */}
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
        <h2 style={{ fontSize: '1.12rem', fontWeight: 800 }}>Flashcard Decks</h2>
        <div className="tabs-row">
          {categories.map((c) => (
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
          gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
          gap: 14,
        }}
      >
        {visibleDecks.map((deck) => {
          const pct = Math.round((deck.mastered / deck.total) * 100);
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
                <span className="badge badge-blue">{deck.category}</span>
                <Layers size={18} color="var(--color-lavender-deep)" />
              </div>
              <h3 style={{ fontSize: '1rem', fontWeight: 800 }}>{deck.title}</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {deck.mastered} of {deck.total} cards mastered ({pct}%)
              </p>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${pct}%`, background: 'var(--color-lavender-deep)' }}
                />
              </div>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => selectDeck(deck.id)}
              >
                Study Deck
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
