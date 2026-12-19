import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { recommendationsData } from '../../data/recommendations';

export default function RecommendedSection() {
  return (
    <div className="edu-card">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 14,
        }}
      >
        <div>
          <h2 style={{ fontSize: '1.08rem', fontWeight: 800 }}>Recommended for You</h2>
        </div>
        <Link
          to="/learn"
          style={{
            fontSize: '0.82rem',
            fontWeight: 700,
            color: 'var(--color-lavender-deep)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
          }}
        >
          See more <ArrowRight size={14} />
        </Link>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(185px, 1fr))',
          gap: 12,
        }}
      >
        {recommendationsData.map((item) => (
          <Link
            key={item.id}
            to={item.route}
            className="edu-card edu-card--interactive"
            style={{
              padding: 13,
              background: 'var(--bg-surface-alt)',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span className={`badge ${item.badge}`}>{item.type}</span>
              <img
                src={item.icon}
                alt={item.type}
                className="illustration-contain"
                style={{ width: 28, height: 28 }}
              />
            </div>
            <h3 style={{ fontSize: '0.86rem', fontWeight: 800, lineHeight: 1.3 }}>{item.title}</h3>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: 'auto' }}>
              {item.duration}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
