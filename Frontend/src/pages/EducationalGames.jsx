import { useState } from 'react';
import { Play, Trophy } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Modal from '../components/common/Modal';
import { gamesData } from '../data/mockData';
import { images } from '../assets/images';

const categories = ['All', 'Database', 'Networking', 'Algorithms', 'Security'];

export default function EducationalGames() {
  const [cat, setCat] = useState('All');
  const [activeGame, setActiveGame] = useState(null);
  const [roundScore, setRoundScore] = useState(0);

  const filtered = cat === 'All' ? gamesData : gamesData.filter((g) => g.category === cat);

  return (
    <div>
      <PageHeader
        section="Study Tools"
        title="Educational Games"
      />

      {/* Achievement Badges Banner */}
      <div
        className="edu-card edu-card--lavender"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          marginBottom: 22,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <img
            src={images.icons.gamingController}
            alt="Educational Games"
            className="illustration-contain"
            style={{ width: 54, height: 54 }}
          />
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Arcade XP & Badges</h2>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              Total Earned: <strong>1,400 XP</strong> • 4 Unlocked Achievement Badges
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <img src={images.doodles.achievementMedal} alt="Medal" style={{ width: 38, height: 38, objectFit: 'contain' }} />
          <img src={images.doodles.trophy} alt="Trophy" style={{ width: 38, height: 38, objectFit: 'contain' }} />
        </div>
      </div>

      {/* Category Filter */}
      <div className="tabs-row" style={{ marginBottom: 18 }}>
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

      {/* Game Gallery */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: 16,
        }}
      >
        {filtered.map((game) => (
          <div
            key={game.id}
            className={`edu-card edu-card--interactive edu-card--${game.tint}`}
            style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span className="badge badge-navy">{game.category}</span>
              <span className="badge badge-lavender">{game.difficulty}</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <img
                src={game.icon}
                alt={game.title}
                className="illustration-contain"
                style={{ width: 52, height: 52 }}
              />
              <div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800 }}>{game.title}</h3>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 700 }}>
                  <Trophy size={12} style={{ verticalAlign: 'middle' }} /> Badge: {game.badge}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
              <span className="badge badge-mint">+{game.xp} XP</span>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setActiveGame(game);
                  setRoundScore(0);
                }}
              >
                <Play size={14} /> Play Now
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={Boolean(activeGame)}
        onClose={() => setActiveGame(null)}
        title={activeGame ? `${activeGame.title} — Practice Arena` : ''}
      >
        {activeGame && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, textAlign: 'center' }}>
            <img
              src={activeGame.icon}
              alt={activeGame.title}
              className="illustration-contain"
              style={{ width: 76, height: 76, margin: '0 auto' }}
            />
            <div className="edu-card" style={{ background: 'var(--bg-surface-alt)' }}>
              <strong style={{ display: 'block', marginBottom: 6 }}>Interactive Round Preview</strong>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                Current Score: <strong>{roundScore} pts</strong> • Target Badge: <strong>{activeGame.badge}</strong>
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 12 }}>
                <button
                  type="button"
                  className="btn btn-lavender btn-sm"
                  onClick={() => setRoundScore((s) => s + 50)}
                >
                  Solve Challenge (+50 pts)
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setActiveGame(null)}
                >
                  Exit Game
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
