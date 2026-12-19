import { useState } from 'react';
import { CheckCircle2, Circle, ArrowRight } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import { careerPathsData } from '../data/mockData';
import { images } from '../assets/images';

export default function CareerPaths() {
  const [selectedCareerId, setSelectedCareerId] = useState(careerPathsData[1].id);
  const selectedCareer =
    careerPathsData.find((c) => c.id === selectedCareerId) || careerPathsData[0];

  return (
    <div>
      <PageHeader
        section="Progress & Settings"
        title="IT Career Paths"
      />

      {/* Interactive Roadmap Visualization */}
      <div className="edu-card edu-card--lavender" style={{ marginBottom: 24 }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
            marginBottom: 18,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <img
              src={selectedCareer.icon}
              alt={selectedCareer.title}
              className="illustration-contain"
              style={{ width: 54, height: 54 }}
            />
            <div>
              <span className="badge badge-navy">Selected Technology Roadmap</span>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 900, marginTop: 4 }}>
                {selectedCareer.title}
              </h2>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img src={images.doodles.graduationCap} alt="" style={{ width: 34, height: 34, objectFit: 'contain' }} />
            <span className="badge badge-mint">{selectedCareer.progress}% Track Readiness</span>
          </div>
        </div>

        {/* Visual Milestone Stepper */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: 12,
          }}
        >
          {selectedCareer.milestones.map((m, idx) => (
            <div
              key={m.label}
              style={{
                background: 'var(--bg-surface)',
                border: m.done ? '2px solid #34A877' : '1.5px dashed var(--border-strong)',
                borderRadius: 'var(--radius-md)',
                padding: 14,
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span className="badge badge-blue">Step {idx + 1}</span>
                {m.done ? (
                  <CheckCircle2 size={18} color="#34A877" />
                ) : (
                  <Circle size={18} color="var(--text-muted)" />
                )}
              </div>
              <strong style={{ fontSize: '0.88rem' }}>{m.label}</strong>
              <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                {m.done ? 'Milestone completed' : 'Upcoming milestone'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* All 6 Career Path Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))',
          gap: 16,
        }}
      >
        {careerPathsData.map((career) => {
          const isSelected = career.id === selectedCareer.id;
          return (
            <div
              key={career.id}
              className={`edu-card edu-card--interactive edu-card--${career.tint}`}
              style={{
                border: isSelected ? '2px solid var(--color-deep-navy)' : undefined,
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <img
                  src={career.icon}
                  alt={career.title}
                  className="illustration-contain"
                  style={{ width: 48, height: 48 }}
                />
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 800 }}>{career.title}</h3>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 700 }}>
                    {career.progress}% completed
                  </span>
                </div>
              </div>

              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${career.progress}%`, background: 'var(--color-deep-navy)' }}
                />
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {career.skills.map((sk) => (
                  <span key={sk} className="badge badge-lavender">
                    {sk}
                  </span>
                ))}
              </div>

              <button
                type="button"
                className={`btn btn-sm ${isSelected ? 'btn-primary' : 'btn-outline'}`}
                style={{ marginTop: 'auto' }}
                onClick={() => setSelectedCareerId(career.id)}
              >
                {isSelected ? 'Viewing Roadmap' : 'View Roadmap'} <ArrowRight size={14} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
