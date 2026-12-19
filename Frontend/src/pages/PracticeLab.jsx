import { useState } from 'react';
import { Play, Terminal } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import { codingProblemsData } from '../data/mockData';

const difficulties = ['All', 'Easy', 'Medium', 'Hard'];
const languages = ['JavaScript', 'Python', 'Java'];

export default function PracticeLab() {
  const [diff, setDiff] = useState('All');
  const [selectedId, setSelectedId] = useState(codingProblemsData[0].id);
  const [lang, setLang] = useState('JavaScript');
  const [codeMap, setCodeMap] = useState({});
  const [output, setOutput] = useState('Click "Run Sample Tests" to inspect simulated test case execution.');

  const filteredProblems =
    diff === 'All'
      ? codingProblemsData
      : codingProblemsData.filter((p) => p.difficulty === diff);

  const problem =
    codingProblemsData.find((p) => p.id === selectedId) || codingProblemsData[0];

  const currentCode =
    codeMap[`${problem.id}-${lang}`] ?? problem.starterCode[lang] ?? '';

  const handleRun = () => {
    setOutput(`Running ${problem.title} (${lang})...\n${problem.expectedOutput}`);
  };

  return (
    <div>
      <PageHeader
        section="Learning & Practice"
        title="Practice Lab"
      />

      <div style={{ display: 'grid', gridTemplateColumns: '280px minmax(0, 1fr)', gap: 18 }}>
        {/* Problem List */}
        <div className="edu-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 800 }}>Problems</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
            {difficulties.map((d) => (
              <button
                key={d}
                type="button"
                className={`btn btn-sm ${diff === d ? 'btn-primary' : 'btn-outline'}`}
                style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                onClick={() => setDiff(d)}
              >
                {d}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {filteredProblems.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setSelectedId(p.id);
                  setOutput('Click "Run Sample Tests" to inspect simulated test case execution.');
                }}
                style={{
                  textAlign: 'left',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-color)',
                  background:
                    p.id === problem.id ? 'var(--color-lavender)' : 'var(--bg-surface-alt)',
                  color: p.id === problem.id ? 'var(--color-deep-navy)' : 'var(--text-primary)',
                  cursor: 'pointer',
                }}
              >
                <div style={{ fontWeight: 800, fontSize: '0.88rem' }}>{p.title}</div>
                <div style={{ fontSize: '0.74rem', opacity: 0.8, marginTop: 2 }}>
                  {p.difficulty} • {p.topic}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Statement + Code Editor + Output */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="edu-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <span className="badge badge-peach">{problem.difficulty}</span>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 900, marginTop: 6 }}>{problem.title}</h2>
              </div>

              <select
                className="select-field"
                style={{ width: 160 }}
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                aria-label="Select programming language"
              >
                {languages.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>

            <p style={{ marginTop: 10, fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
              {problem.statement}
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10, marginTop: 14 }}>
              {problem.examples.map((ex, i) => (
                <div
                  key={i}
                  style={{
                    padding: 10,
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-surface-alt)',
                    fontSize: '0.8rem',
                    fontFamily: 'monospace',
                  }}
                >
                  <div><strong>Input:</strong> {ex.input}</div>
                  <div><strong>Output:</strong> {ex.output}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="edu-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <strong style={{ fontSize: '0.92rem' }}>Code Editor ({lang})</strong>
              <button type="button" className="btn btn-primary btn-sm" onClick={handleRun}>
                <Play size={14} /> Run Sample Tests
              </button>
            </div>
            <textarea
              className="textarea-field"
              rows={10}
              value={currentCode}
              onChange={(e) =>
                setCodeMap((prev) => ({
                  ...prev,
                  [`${problem.id}-${lang}`]: e.target.value,
                }))
              }
              style={{
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                fontSize: '0.86rem',
                background: '#1C1B33',
                color: '#F4F1FF',
              }}
              aria-label="Code editor"
            />
          </div>

          <div className="edu-card" style={{ background: 'var(--bg-surface-alt)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <Terminal size={16} />
              <strong style={{ fontSize: '0.9rem' }}>Output Panel</strong>
            </div>
            <pre
              style={{
                margin: 0,
                fontSize: '0.84rem',
                whiteSpace: 'pre-wrap',
                color: 'var(--text-primary)',
              }}
            >
              {output}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
