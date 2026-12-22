import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Clock, History, Play, RotateCcw, Trophy } from 'lucide-react';
import { quizApi } from '../../services/quizService';
import { images } from '../../assets/images';

const DIFFICULTIES = ['All', 'Beginner', 'Intermediate', 'Advanced'];

export default function SubjectQuizTab({ subject }) {
  const [difficulty, setDifficulty] = useState('All');
  const [topicFilter, setTopicFilter] = useState('All');
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [attempts, setAttempts] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    let active = true;
    setActiveQuiz(null);
    setSubmitted(false);
    setDifficulty('All');
    setTopicFilter('All');
    setLoadingHistory(true);
    quizApi
      .listAttempts(subject.slug)
      .then((rows) => {
        if (active) setAttempts(Array.isArray(rows) ? rows : []);
      })
      .catch(() => {
        if (active) setAttempts([]);
      })
      .finally(() => {
        if (active) setLoadingHistory(false);
      });
    return () => {
      active = false;
    };
  }, [subject.slug]);

  const topics = useMemo(() => {
    const set = new Set((subject.quizzes || []).map((q) => q.topic).filter(Boolean));
    return ['All', ...Array.from(set)];
  }, [subject.quizzes]);

  const visibleQuizzes = useMemo(() => {
    return (subject.quizzes || []).filter((q) => {
      const matchDiff = difficulty === 'All' || q.difficulty === difficulty;
      const matchTopic = topicFilter === 'All' || q.topic === topicFilter;
      return matchDiff && matchTopic;
    });
  }, [subject.quizzes, difficulty, topicFilter]);

  const bestScoreByQuiz = useMemo(() => {
    const map = {};
    for (const a of attempts) {
      map[a.quiz_id] = Math.max(map[a.quiz_id] ?? 0, a.percentage);
    }
    return map;
  }, [attempts]);

  const avgScore = useMemo(() => {
    if (!attempts.length) return 0;
    return Math.round(attempts.reduce((sum, a) => sum + a.percentage, 0) / attempts.length);
  }, [attempts]);

  const startQuiz = (quiz) => {
    setActiveQuiz(quiz);
    setQIndex(0);
    setAnswers({});
    setSubmitted(false);
    setSaveError('');
  };

  const scoreCount = activeQuiz
    ? activeQuiz.questions.reduce((acc, q, idx) => (answers[idx] === q.answer ? acc + 1 : acc), 0)
    : 0;

  const handleSubmitQuiz = async () => {
    setSubmitted(true);
    setSaveError('');
    try {
      const saved = await quizApi.recordAttempt(subject.slug, {
        quiz_id: activeQuiz.id,
        quiz_title: activeQuiz.title,
        topic: activeQuiz.topic || null,
        difficulty: activeQuiz.difficulty,
        score: scoreCount,
        total_questions: activeQuiz.questions.length,
        answers_json: JSON.stringify(answers),
      });
      setAttempts((prev) => [saved, ...prev]);
    } catch (err) {
      setSaveError(err.message || 'Score could not be saved.');
    }
  };

  if (activeQuiz && !submitted) {
    const question = activeQuiz.questions[qIndex];
    const progressPct = Math.round(((qIndex + 1) / activeQuiz.questions.length) * 100);
    return (
      <div className="edu-card" style={{ maxWidth: 760 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
          <div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <span className="badge badge-lavender">{subject.name}</span>
              <span className="badge badge-blue">{activeQuiz.difficulty}</span>
            </div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 900, marginTop: 6 }}>{activeQuiz.title}</h2>
          </div>
          <span className="badge badge-mint">
            Question {qIndex + 1} / {activeQuiz.questions.length}
          </span>
        </div>

        <div className="progress-track" style={{ marginBottom: 20 }}>
          <div className="progress-fill" style={{ width: `${progressPct}%`, background: 'var(--color-lavender-deep)' }} />
        </div>

        <p style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 16 }}>{question.q}</p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {question.options.map((opt, idx) => {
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
                  border: selected ? '2px solid var(--color-lavender-deep)' : '1px solid var(--border-color)',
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

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 22, flexWrap: 'wrap', gap: 10 }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveQuiz(null)}>
            Exit Quiz
          </button>
          <div style={{ display: 'flex', gap: 8 }}>
            {qIndex > 0 && (
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setQIndex((i) => i - 1)}>
                Previous
              </button>
            )}
            {qIndex < activeQuiz.questions.length - 1 ? (
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setQIndex((i) => i + 1)}>
                Next Question
              </button>
            ) : (
              <button type="button" className="btn btn-primary btn-sm" onClick={handleSubmitQuiz}>
                Submit Quiz
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (activeQuiz && submitted) {
    const pct = Math.round((scoreCount / activeQuiz.questions.length) * 100);
    return (
      <div className="edu-card edu-card--mint" style={{ maxWidth: 680, textAlign: 'center', padding: 28 }}>
        <img src={images.doodles.trophy} alt="" className="illustration-contain" style={{ width: 68, height: 68, margin: '0 auto 10px' }} />
        <h2 style={{ fontSize: '1.45rem', fontWeight: 900 }}>Quiz Complete</h2>
        <p style={{ color: 'var(--text-secondary)', marginTop: 6 }}>
          You scored <strong>{scoreCount} / {activeQuiz.questions.length}</strong> ({pct}%).
        </p>
        {saveError && (
          <p role="alert" style={{ color: '#C62828', fontSize: '0.84rem', marginTop: 8 }}>{saveError}</p>
        )}

        <div style={{ textAlign: 'left', marginTop: 18, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {activeQuiz.questions.map((q, idx) => {
            const correct = answers[idx] === q.answer;
            return (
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
                <CheckCircle2 size={16} color={correct ? '#34A877' : '#D8653A'} style={{ flexShrink: 0 }} />
                <span>
                  <strong>Q{idx + 1}:</strong> {correct ? 'Correct' : `Answer: ${q.options[q.answer]}`}
                </span>
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 20 }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => startQuiz(activeQuiz)}>
            <RotateCcw size={14} /> Retry
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setActiveQuiz(null)}>
            Back to Quizzes
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* Score summary strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
        <div className="edu-card" style={{ padding: 16 }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>Available Quizzes</span>
          <div style={{ fontSize: '1.45rem', fontWeight: 900, marginTop: 4 }}>{(subject.quizzes || []).length}</div>
        </div>
        <div className="edu-card" style={{ padding: 16 }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>Total Attempts</span>
          <div style={{ fontSize: '1.45rem', fontWeight: 900, marginTop: 4 }}>{attempts.length}</div>
        </div>
        <div className="edu-card" style={{ padding: 16 }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>Average Score</span>
          <div style={{ fontSize: '1.45rem', fontWeight: 900, marginTop: 4 }}>{avgScore}%</div>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
        <div className="tabs-row scrollable-tabs">
          {DIFFICULTIES.map((d) => (
            <button
              key={d}
              type="button"
              className={`tab-btn ${difficulty === d ? 'active' : ''}`}
              onClick={() => setDifficulty(d)}
            >
              {d}
            </button>
          ))}
        </div>

        <select
          className="select-field"
          style={{ width: 'auto', minWidth: 220 }}
          value={topicFilter}
          onChange={(e) => setTopicFilter(e.target.value)}
          aria-label="Filter quizzes by topic"
        >
          {topics.map((t) => (
            <option key={t} value={t}>
              {t === 'All' ? 'All Topics' : t}
            </option>
          ))}
        </select>
      </div>

      {/* Available quizzes */}
      {visibleQuizzes.length === 0 ? (
        <div className="edu-card" style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
          No quizzes match the selected filters.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
          {visibleQuizzes.map((quiz) => {
            const best = bestScoreByQuiz[quiz.id];
            return (
              <div key={quiz.id} className="edu-card edu-card--interactive" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span className="badge badge-lavender">{quiz.difficulty}</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    <Clock size={13} /> {quiz.duration}
                  </span>
                </div>
                <div>
                  <h3 style={{ fontSize: '1.02rem', fontWeight: 800 }}>{quiz.title}</h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4 }}>
                    {quiz.topic} • {quiz.questions.length} questions
                  </p>
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', marginBottom: 5, color: 'var(--text-secondary)', fontWeight: 600 }}>
                    <span>Best score</span>
                    <span>{best != null ? `${best}%` : 'Not attempted'}</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${best ?? 0}%`, background: 'var(--color-lavender-deep)' }} />
                  </div>
                </div>
                <button type="button" className="btn btn-primary btn-sm" style={{ marginTop: 'auto' }} onClick={() => startQuiz(quiz)}>
                  <Play size={14} /> {best != null ? 'Retake Quiz' : 'Start Quiz'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Attempt history */}
      <div className="edu-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <History size={18} color="var(--color-lavender-deep)" />
          <h3 style={{ fontSize: '1.02rem', fontWeight: 800 }}>Attempt History</h3>
        </div>
        {loadingHistory ? (
          <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>Loading attempts...</p>
        ) : attempts.length === 0 ? (
          <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
            No quiz attempts yet for {subject.name}. Start a quiz above to track your progress.
          </p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="clean-table">
              <thead>
                <tr>
                  <th>Quiz</th>
                  <th>Difficulty</th>
                  <th>Score</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {attempts.slice(0, 10).map((a) => (
                  <tr key={a.id}>
                    <td style={{ fontWeight: 700 }}>{a.quiz_title}</td>
                    <td><span className="badge badge-blue">{a.difficulty}</span></td>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 700 }}>
                        <Trophy size={13} color="#D49B27" /> {a.score}/{a.total_questions} ({a.percentage}%)
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                      {new Date(a.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
