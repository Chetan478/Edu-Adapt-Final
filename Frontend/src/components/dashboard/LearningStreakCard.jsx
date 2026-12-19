import { Flame, Check } from 'lucide-react';
import { images } from '../../assets/images';
import { weeklyStreakData } from '../../data/mockData';

export default function LearningStreakCard() {
  return (
    <div className="edu-card edu-card--peach">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span
            style={{
              width: 38,
              height: 38,
              borderRadius: 12,
              background: 'var(--bg-surface)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#EA6A3B',
            }}
          >
            <Flame size={20} fill="#FFB38A" />
          </span>
          <div>
            <h2 style={{ fontSize: '1.08rem', fontWeight: 800 }}>Learning Streak</h2>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              6-day active study streak!
            </p>
          </div>
        </div>
        <img
          src={images.doodles.trophy}
          alt="Streak trophy"
          style={{ width: 34, height: 34, objectFit: 'contain' }}
        />
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: 6,
          marginTop: 8,
        }}
      >
        {weeklyStreakData.map((d) => (
          <div
            key={d.day}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                background: d.completed ? 'var(--color-deep-navy)' : 'var(--bg-surface)',
                color: d.completed ? '#fff' : 'var(--text-muted)',
                border: '1.5px solid var(--border-color)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.72rem',
                fontWeight: 700,
              }}
              title={`${d.day}: ${d.minutes} mins`}
            >
              {d.completed ? <Check size={14} strokeWidth={3} /> : d.minutes + 'm'}
            </div>
            <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
              {d.day}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
