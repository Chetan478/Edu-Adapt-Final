import { Link } from 'react-router-dom';
import { subjectsCatalog } from '../../data/subjectsCatalog';

export default function MySubjectsSection() {
  const coreSubjects = subjectsCatalog.filter((s) => s.group === 'core');

  return (
    <section aria-labelledby="my-subjects-heading">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 12,
        }}
      >
        <h2 id="my-subjects-heading" style={{ fontSize: '1.15rem', fontWeight: 800 }}>
          My Subjects
        </h2>
        <span className="badge badge-blue">{coreSubjects.length} Core Subjects</span>
      </div>

      <div className="subjects-grid">
        {coreSubjects.map((sub) => (
          <Link
            key={sub.slug}
            to={`/subjects/${sub.slug}`}
            className="edu-card edu-card--interactive"
            style={{
              padding: 16,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              textDecoration: 'none',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  background: sub.accentBg,
                  padding: 6,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <img
                  src={sub.icon}
                  alt={sub.name}
                  className="illustration-contain"
                  style={{ width: '100%', height: '100%' }}
                />
              </div>
              <span className="badge badge-lavender">{sub.progress}%</span>
            </div>

            <div>
              <h3 style={{ fontSize: '0.96rem', fontWeight: 800 }}>{sub.name}</h3>
              <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: 2 }}>
                {sub.lessonsCompleted} of {sub.totalLessons} lessons completed
              </p>
            </div>

            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${sub.progress}%`,
                  background: sub.color,
                }}
              />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
