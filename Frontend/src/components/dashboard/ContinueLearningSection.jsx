import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { subjectsData } from '../../data/subjects';

export default function ContinueLearningSection() {
  const activeSubjects = subjectsData.slice(0, 3);

  return (
    <section aria-labelledby="continue-learning-heading">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 12,
        }}
      >
        <h2 id="continue-learning-heading" style={{ fontSize: '1.15rem', fontWeight: 800 }}>
          Continue Learning
        </h2>
        <Link
          to="/courses"
          style={{
            fontSize: '0.84rem',
            fontWeight: 700,
            color: 'var(--color-lavender-deep)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
          }}
        >
          All courses <ArrowRight size={14} />
        </Link>
      </div>

      <div className="continue-cards-row">
        {activeSubjects.map((subject) => (
          <div
            key={subject.id}
            className="edu-card edu-card--interactive"
            style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 14,
                  background: subject.accentBg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  padding: 6,
                }}
              >
                <img
                  src={subject.illustration}
                  alt={subject.name}
                  className="illustration-contain"
                  style={{ width: '100%', height: '100%' }}
                />
              </div>

              <div style={{ minWidth: 0, flex: 1 }}>
                <h3 style={{ fontSize: '0.96rem', fontWeight: 800 }}>{subject.name}</h3>
                <p
                  style={{
                    fontSize: '0.78rem',
                    color: 'var(--text-secondary)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {subject.currentTopic}
                </p>
              </div>
            </div>

            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  marginBottom: 6,
                  color: 'var(--text-secondary)',
                }}
              >
                <span>
                  {subject.lessonsCompleted}/{subject.totalLessons} lessons
                </span>
                <span style={{ color: 'var(--text-primary)' }}>{subject.progress}%</span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{
                    width: `${subject.progress}%`,
                    background: subject.color,
                    border: '1px solid rgba(36,35,74,0.12)',
                  }}
                />
              </div>
            </div>

            <Link to="/learn" className="btn btn-outline btn-sm" style={{ width: '100%' }}>
              Continue <ArrowRight size={14} />
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
