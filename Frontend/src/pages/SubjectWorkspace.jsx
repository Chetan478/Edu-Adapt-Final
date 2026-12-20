import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Bot, CheckCircle2, Circle, Layers, GitFork, Sparkles } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import SubjectQuizTab from '../components/subjects/SubjectQuizTab';
import SubjectResourcesTab from '../components/subjects/SubjectResourcesTab';
import { getSubjectBySlug } from '../data/subjectsCatalog';
import { useAITutor } from '../context/AITutorContext';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'syllabus', label: 'Syllabus' },
  { id: 'learn', label: 'Learn' },
  { id: 'quiz', label: 'Quiz' },
  { id: 'revision', label: 'Revision' },
  { id: 'resources', label: 'Resources' },
];

export default function SubjectWorkspace() {
  const { subjectSlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { openSubjectChat } = useAITutor();

  const subject = getSubjectBySlug(subjectSlug);
  const initialTab = TABS.some((t) => t.id === searchParams.get('tab'))
    ? searchParams.get('tab')
    : 'overview';
  const [activeTab, setActiveTab] = useState(initialTab);

  // Local toggle state for syllabus checkboxes
  const [checkedTopics, setCheckedTopics] = useState({});

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    setActiveTab(TABS.some((t) => t.id === tabParam) ? tabParam : 'overview');
  }, [subjectSlug, searchParams]);

  useEffect(() => {
    if (!subject) return;
    const initial = {};
    for (const u of subject.syllabusUnits || []) {
      for (const t of u.topics || []) {
        initial[t.id] = Boolean(t.done);
      }
    }
    setCheckedTopics(initial);
  }, [subject]);

  if (!subject) {
    return (
      <div className="edu-card" style={{ padding: 36, textAlign: 'center' }}>
        <h2 style={{ fontWeight: 800, marginBottom: 10 }}>Subject not found</h2>
        <Link to="/courses" className="btn btn-primary btn-sm">
          Back to My Learning
        </Link>
      </div>
    );
  }

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId }, { replace: true });
  };

  const handleAskTutor = async (topicName = '') => {
    await openSubjectChat(subject.slug, subject.name, topicName);
    navigate('/ai-tutor');
  };

  const allTopics = (subject.syllabusUnits || []).flatMap((u) => u.topics || []);
  const doneCount = allTopics.filter((t) => checkedTopics[t.id]).length;
  const computedProgress = allTopics.length ? Math.round((doneCount / allTopics.length) * 100) : subject.progress;

  return (
    <div>
      <PageHeader
        section={subject.group === 'extra' ? 'Extra-Curriculum' : 'My Sets • Subjects'}
        title={subject.name}
        actions={
          <button type="button" className="btn btn-lavender btn-sm" onClick={() => handleAskTutor()}>
            <Bot size={15} /> Ask AI Tutor
          </button>
        }
      />

      {/* Subject Workspace Tabs (horizontally scrollable on small screens) */}
      <div className="tabs-scroll-wrap" style={{ marginBottom: 22 }}>
        <div className="tabs-row" role="tablist" aria-label={`${subject.name} sections`}>
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => handleSelectTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* OVERVIEW */}
      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="edu-card edu-card--lavender" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 18,
                  background: 'var(--bg-surface)',
                  padding: 10,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <img src={subject.icon} alt={subject.name} className="illustration-contain" style={{ width: '100%', height: '100%' }} />
              </div>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 900 }}>{subject.name} Workspace</h2>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                  Current focus: <strong>{subject.currentTopic}</strong> • {subject.instructor}
                </p>
              </div>
            </div>
            <div style={{ minWidth: 180 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 700, marginBottom: 6 }}>
                <span>Syllabus Progress</span>
                <span>{computedProgress}%</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${computedProgress}%`, background: 'var(--color-deep-navy)' }} />
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
            <button type="button" className="edu-card edu-card--interactive" style={{ textAlign: 'left', cursor: 'pointer' }} onClick={() => handleSelectTab('syllabus')}>
              <span className="badge badge-blue">Syllabus</span>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, marginTop: 8 }}>{doneCount}/{allTopics.length} Topics</h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 4 }}>Track unit-by-unit completion</p>
            </button>
            <button type="button" className="edu-card edu-card--interactive" style={{ textAlign: 'left', cursor: 'pointer' }} onClick={() => handleSelectTab('quiz')}>
              <span className="badge badge-mint">Quiz</span>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, marginTop: 8 }}>{subject.quizzes.length} Quizzes</h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 4 }}>Topic tests & attempt history</p>
            </button>
            <button type="button" className="edu-card edu-card--interactive" style={{ textAlign: 'left', cursor: 'pointer' }} onClick={() => handleSelectTab('revision')}>
              <span className="badge badge-peach">Revision</span>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, marginTop: 8 }}>{subject.revisionPoints.length} Key Points</h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 4 }}>Quick formulas & exam recall</p>
            </button>
            <button type="button" className="edu-card edu-card--interactive" style={{ textAlign: 'left', cursor: 'pointer' }} onClick={() => handleSelectTab('resources')}>
              <span className="badge badge-lavender">Resources</span>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, marginTop: 8 }}>Notes & Files</h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 4 }}>Generated notes & uploaded materials</p>
            </button>
          </div>
        </div>
      )}

      {/* SYLLABUS */}
      {activeTab === 'syllabus' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {(subject.syllabusUnits || []).map((unit) => (
            <div key={unit.unit} className="edu-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <div>
                  <span className="badge badge-lavender">{unit.unit}</span>
                  <h3 style={{ fontSize: '1.06rem', fontWeight: 800, marginTop: 6 }}>{unit.title}</h3>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {unit.topics.map((topic) => {
                  const done = Boolean(checkedTopics[topic.id]);
                  return (
                    <div
                      key={topic.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                        padding: '10px 12px',
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--bg-surface-alt)',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setCheckedTopics((prev) => ({ ...prev, [topic.id]: !prev[topic.id] }))}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          background: 'transparent',
                          border: 'none',
                          color: 'var(--text-primary)',
                          cursor: 'pointer',
                          textAlign: 'left',
                          fontWeight: 600,
                          fontSize: '0.9rem',
                        }}
                      >
                        {done ? <CheckCircle2 size={18} color="#34A877" /> : <Circle size={18} color="var(--text-muted)" />}
                        <span style={{ textDecoration: done ? 'line-through' : 'none', opacity: done ? 0.72 : 1 }}>
                          {topic.name}
                        </span>
                      </button>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => handleAskTutor(topic.name)}>
                        <Sparkles size={13} /> Ask Tutor
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* LEARN */}
      {activeTab === 'learn' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
          {(subject.learnModules || []).map((mod) => (
            <div key={mod.title} className="edu-card edu-card--interactive" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge badge-blue">{mod.level}</span>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{mod.duration}</span>
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800 }}>{mod.title}</h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>{mod.summary}</p>
              <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
                <button type="button" className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => handleAskTutor(mod.title)}>
                  <Bot size={14} /> Learn with Tutor
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => handleSelectTab('resources')}>
                  Notes
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* QUIZ (renamed from Practice) */}
      {activeTab === 'quiz' && <SubjectQuizTab subject={subject} />}

      {/* REVISION */}
      {activeTab === 'revision' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 16 }}>
          <div className="edu-card edu-card--peach">
            <h3 style={{ fontSize: '1.04rem', fontWeight: 800, marginBottom: 12 }}>High-Yield Revision Points</h3>
            <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 9, fontSize: '0.9rem' }}>
              {(subject.revisionPoints || []).map((pt, idx) => (
                <li key={idx}>{pt}</li>
              ))}
            </ul>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="edu-card edu-card--blue">
              <h3 style={{ fontSize: '1.04rem', fontWeight: 800, marginBottom: 10 }}>Formulas & Rules</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {(subject.formulas || []).map((f, idx) => (
                  <code
                    key={idx}
                    style={{
                      padding: '10px 12px',
                      borderRadius: 10,
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-color)',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                    }}
                  >
                    {f}
                  </code>
                ))}
              </div>
            </div>

            <div className="edu-card" style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link to="/flashcards" className="btn btn-outline btn-sm" style={{ flex: 1 }}>
                <Layers size={14} /> Flashcards
              </Link>
              <Link to="/mind-maps" className="btn btn-outline btn-sm" style={{ flex: 1 }}>
                <GitFork size={14} /> Mind Maps
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* RESOURCES (Strictly Subject-Isolated) */}
      {activeTab === 'resources' && <SubjectResourcesTab subject={subject} />}
    </div>
  );
}
