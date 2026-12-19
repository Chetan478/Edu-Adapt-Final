import { useState } from 'react';
import { Play, Clock, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import { coursesData } from '../data/courses';
import { images } from '../assets/images';

const categories = ['All', 'Core CS', 'Programming', 'Databases', 'Networking', 'AI & Data'];

export default function MyCourses() {
  const [activeCategory, setActiveCategory] = useState('All');

  const recentCourses = coursesData.filter((c) => c.recent);
  const filteredCourses =
    activeCategory === 'All'
      ? coursesData
      : coursesData.filter((c) => c.category === activeCategory);

  return (
    <div>
      <PageHeader
        section="Main Navigation"
        title="My Courses"
        actions={
          <Link to="/learn" className="btn btn-primary btn-sm">
            Explore New Topics
          </Link>
        }
      />

      {/* Recently Accessed */}
      <section style={{ marginBottom: 26 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <img src={images.doodles.openBook} alt="" style={{ width: 28, height: 28, objectFit: 'contain' }} />
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Recently Accessed</h2>
        </div>

        <div className="continue-cards-row">
          {recentCourses.map((course) => (
            <div key={course.id} className={`edu-card edu-card--interactive edu-card--${course.tint}`}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <span className="badge badge-navy">{course.category}</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                  {course.lastAccessed}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <img
                  src={course.icon}
                  alt={course.title}
                  className="illustration-contain"
                  style={{ width: 46, height: 46 }}
                />
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 800 }}>{course.title}</h3>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    {course.completedLessons}/{course.totalLessons} lessons completed
                  </span>
                </div>
              </div>

              <div className="progress-track" style={{ marginBottom: 12 }}>
                <div
                  className="progress-fill"
                  style={{ width: `${course.progress}%`, background: 'var(--color-deep-navy)' }}
                />
              </div>

              <Link to="/video-lessons" className="btn btn-primary btn-sm" style={{ width: '100%' }}>
                <Play size={14} /> Continue Learning ({course.progress}%)
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Course Categories & Catalog */}
      <section>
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
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>All Enrolled Courses</h2>
          <div className="tabs-row">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`tab-btn ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: 16,
          }}
        >
          {filteredCourses.map((course) => (
            <div
              key={course.id}
              className="edu-card edu-card--interactive"
              style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: 14,
                      background: 'var(--bg-surface-alt)',
                      padding: 7,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <img
                      src={course.icon}
                      alt={course.title}
                      className="illustration-contain"
                      style={{ width: '100%', height: '100%' }}
                    />
                  </div>
                  <div>
                    <span className="badge badge-lavender" style={{ marginBottom: 4 }}>
                      {course.level}
                    </span>
                    <h3 style={{ fontSize: '1.02rem', fontWeight: 800 }}>{course.title}</h3>
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.78rem',
                  color: 'var(--text-muted)',
                  fontWeight: 600,
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <CheckCircle size={14} color="#34A877" /> {course.completedLessons}/{course.totalLessons} lessons
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Clock size={14} /> {course.duration}
                </span>
              </div>

              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${course.progress}%`, background: 'var(--color-lavender-deep)' }}
                />
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <Link to="/notes-studio" className="btn btn-outline btn-sm" style={{ flex: 1 }}>
                  Notes
                </Link>
                <Link to="/video-lessons" className="btn btn-lavender btn-sm" style={{ flex: 1 }}>
                  Resume ({course.progress}%)
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
