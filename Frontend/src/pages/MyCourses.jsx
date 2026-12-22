import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import { subjectsCatalog } from '../data/subjectsCatalog';

export default function MyCourses() {
  const coreSubjects = subjectsCatalog.filter((s) => s.group === 'core');
  const extraSubjects = subjectsCatalog.filter((s) => s.group === 'extra');

  const renderCard = (sub) => (
    <Link
      key={sub.slug}
      to={`/subjects/${sub.slug}`}
      className="edu-card edu-card--interactive"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        textDecoration: 'none',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <div
          style={{
            width: 50,
            height: 50,
            borderRadius: 14,
            background: sub.accentBg,
            padding: 8,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <img src={sub.icon} alt={sub.name} className="illustration-contain" style={{ width: '100%', height: '100%' }} />
        </div>
        <span className="badge badge-lavender">{sub.progress}%</span>
      </div>

      <div>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 800 }}>{sub.name}</h3>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4 }}>
          {sub.currentTopic}
        </p>
      </div>

      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${sub.progress}%`, background: 'var(--color-lavender-deep)' }} />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-lavender-deep)', marginTop: 'auto' }}>
        <span>{sub.lessonsCompleted}/{sub.totalLessons} lessons</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          Open Workspace <ArrowRight size={14} />
        </span>
      </div>
    </Link>
  );

  return (
    <div>
      <PageHeader section="Home" title="My Learning" />

      <section style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: '1.12rem', fontWeight: 800, marginBottom: 14 }}>Subjects</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
          {coreSubjects.map(renderCard)}
        </div>
      </section>

      <section>
        <h2 style={{ fontSize: '1.12rem', fontWeight: 800, marginBottom: 14 }}>Extra-Curriculum</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
          {extraSubjects.map(renderCard)}
        </div>
      </section>
    </div>
  );
}
