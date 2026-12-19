import { Award, BookCheck, CheckSquare } from 'lucide-react';
import { Link } from 'react-router-dom';
import ProgressRing from '../common/ProgressRing';

export default function StudyProgressCard() {
  return (
    <div className="edu-card">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <h2 style={{ fontSize: '1.08rem', fontWeight: 800 }}>Study Progress</h2>
        <Link
          to="/progress-insights"
          style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-lavender-deep)' }}
        >
          Insights →
        </Link>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <ProgressRing
          size={94}
          strokeWidth={9}
          percentage={64}
          label="64%"
          sublabel="Overall"
          color="var(--color-lavender-deep)"
        />

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 9 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.84rem' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)' }}>
              <BookCheck size={15} /> Subjects Active
            </span>
            <strong>5 / 5</strong>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.84rem' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)' }}>
              <CheckSquare size={15} /> Lessons Done
            </span>
            <strong>35 / 56</strong>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.84rem' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)' }}>
              <Award size={15} /> Quiz Avg Score
            </span>
            <span className="badge badge-mint">86%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
