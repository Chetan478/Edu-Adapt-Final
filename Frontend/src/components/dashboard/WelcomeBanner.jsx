import { ArrowRight, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { images } from '../../assets/images';
import { useAuth } from '../../hooks/useAuth';
import StudentIllustration from '../illustrations/StudentIllustration';

export default function WelcomeBanner() {
  const { user } = useAuth();
  const firstName = user?.name?.split(' ')[0] || 'Student';

  return (
    <section className="welcome-banner" aria-label="Personalized Welcome Banner">
      <img
        src={images.decorations.lavenderBlob}
        alt=""
        className="welcome-banner-blob welcome-banner-blob--left"
      />
      <img
        src={images.decorations.peachBlob}
        alt=""
        className="welcome-banner-blob welcome-banner-blob--right"
      />
      <img
        src={images.decorations.sparkles}
        alt=""
        className="welcome-banner-sparkles"
      />

      <div className="welcome-banner-content">
        <span className="badge badge-lavender" style={{ alignSelf: 'flex-start' }}>
          Learn • Adapt • Grow
        </span>

        <h1 className="welcome-banner-title">
          Welcome back,{' '}
          <span className="welcome-banner-highlight">{firstName}!</span>
        </h1>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 4 }}>
          <Link to="/courses" className="btn btn-primary">
            Continue Learning <ArrowRight size={16} />
          </Link>
          <Link to="/study-planner" className="btn btn-outline">
            View Today’s Schedule
          </Link>
        </div>
      </div>

      <div className="welcome-banner-visual">
        <div className="welcome-student-frame">
          <StudentIllustration variant="banner" className="welcome-student-img" />
        </div>

        <div className="welcome-checklist-card" aria-hidden="true">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
            <img
              src={images.doodles.lightbulb}
              alt=""
              style={{ width: 18, height: 18, objectFit: 'contain' }}
            />
            <span style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--color-lavender-deep)' }}>
              Study Goals
            </span>
          </div>
          {['Better Notes', 'Clear Concepts', 'Higher Scores'].map((item) => (
            <div key={item} className="welcome-checklist-item">
              <Check size={13} color="var(--color-lavender-deep)" strokeWidth={3} />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
