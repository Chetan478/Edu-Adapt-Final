import { useState } from 'react';
import { CheckCircle2, Play, RotateCcw } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import { quizzesData } from '../data/mockData';
import { images } from '../assets/images';

const quizCategories = ['All', 'Operating Systems', 'DBMS', 'Computer Networks'];

export default function QuizzesTests() {
  const [cat, setCat] = useState('All');
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const visibleQuizzes =
    cat === 'All' ? quizzesData : quizzesData.filter((q) => q.category === cat);

  const startQuiz = (quiz) => {
    setActiveQuiz(quiz);
    setQIndex(0);
    setAnswers({});
    setSubmitted(false);
  };

  const scoreCount = activeQuiz
    ? activeQuiz.questions.reduce(
        (acc, q, idx) => (answers[idx] === q.answer ? acc + 1 : acc),
        0
      )
    : 0;

  return (
    <div>
      <PageHeader
        section="Learning & Practice"
        title="Quizzes & Tests"
      />

      {!activeQuiz ? (
        <>
          <div className="tabs-row" style={{ marginBottom: 18 }}>
            {quizCategories.map((c) => (
              <button
                key={c}
                type="button"
                className={`tab-btn ${cat === c ? 'active' : ''}`}
                onClick={() => setCat(c)}
              >
                {c}
              </button>
            ))}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(295px, 1fr))',
              gap: 16,
            }}
          >
            {visibleQuizzes.map((quiz) => (
              <div
                key={quiz.id}
                className="edu-card edu-card--interactive"
                style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge badge-lavender">{quiz.category}</span>
                  <span className="badge badge-blue">{quiz.difficulty}</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <img
                    src={images.doodles.clipboardChecklist}
                    alt=""
                    style={{ width: 42, height: 42, objectFit: 'contain' }}
                  />
                  <div>
                    <h3 style={{ fontSize: '1.02rem', fontWeight: 800 }}>{quiz.title}</h3>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {quiz.questions.length} Questions • {quiz.duration}
                    </span>
                  </div>
                </div>

                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${quiz.bestScore}%`, background: 'var(--color-lavender-deep)' }}
                  />
                </div>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                  Previous Best: {quiz.bestScore}%
                </span>

                <button type="button" className="btn btn-primary btn-sm" onClick={() => startQuiz(quiz)}>
                  <Play size={14} /> Start Quiz
                </button>
              </div>
            ))}
          </div>
        </>
      ) : !submitted ? (
        /* Question Interface Mockup */
        <div className="edu-card" style={{ maxWidth: 740 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <div>
              <span className="badge badge-lavender">{activeQuiz.category}</span>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 900, marginTop: 4 }}>{activeQuiz.title}</h2>
            </div>
            <span className="badge badge-blue">
              Question {qIndex + 1} / {activeQuiz.questions.length}
            </span>
          </div>

          <div className="progress-track" style={{ marginBottom: 20 }}>
            <div
              className="progress-fill"
              style={{
                width: `${((qIndex + 1) / activeQuiz.questions.length) * 100}%`,
                background: 'var(--color-lavender-deep)',
              }}
            />
          </div>

          <p style={{ fontSize: '1.06rem', fontWeight: 700, marginBottom: 16 }}>
            {activeQuiz.questions[qIndex].q}
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {activeQuiz.questions[qIndex].options.map((opt, idx) => {
              const selected = answers[qIndex] === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setAnswers((prev) => ({ ...prev, [qIndex]: idx }))}
                  style={{
                    textAlign: 'left',
                    padding: '13px 16px',
                    borderRadius: 'var(--radius-md)',
                    border: selected ? '2px solid var(--color-deep-navy)' : '1px solid var(--border-color)',
                    background: selected ? 'var(--color-lavender-soft)' : 'var(--bg-surface-alt)',
                    color: 'var(--text-primary)',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {String.fromCharCode(65 + idx)}. {opt}
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 22 }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveQuiz(null)}>
              Back to Quizzes
            </button>
            <div style={{ display: 'flex', gap: 8 }}>
              {qIndex < activeQuiz.questions.length - 1 ? (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setQIndex((i) => i + 1)}
                >
                  Next Question
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setSubmitted(true)}
                >
                  Submit Quiz
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Results Screen Mockup */
        <div className="edu-card edu-card--mint" style={{ maxWidth: 660, textAlign: 'center', padding: 32 }}>
          <img
            src={images.doodles.trophy}
            alt="Quiz complete"
            className="illustration-contain"
            style={{ width: 74, height: 74, margin: '0 auto 12px' }}
          />
          <h2 style={{ fontSize: '1.5rem', fontWeight: 900 }}>Quiz Complete!</h2>
          <p style={{ color: 'var(--text-secondary)', marginTop: 6 }}>
            You answered <strong>{scoreCount}</strong> out of{' '}
            <strong>{activeQuiz.questions.length}</strong> questions accurately (
            {Math.round((scoreCount / activeQuiz.questions.length) * 100)}%).
          </p>

          <div style={{ textAlign: 'left', marginTop: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {activeQuiz.questions.map((q, idx) => (
              <div
                key={idx}
                style={{
                  padding: 12,
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-surface)',
                  fontSize: '0.84rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <CheckCircle2
                  size={16}
                  color={answers[idx] === q.answer ? '#34A877' : '#D8653A'}
                />
                <span>
                  <strong>Q{idx + 1}:</strong> Correct answer is <em>{q.options[q.answer]}</em>
                </span>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 20 }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => startQuiz(activeQuiz)}>
              <RotateCcw size={14} /> Retry Quiz
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setActiveQuiz(null)}>
              All Quizzes
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
