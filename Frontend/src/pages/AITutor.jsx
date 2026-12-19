import { useState } from 'react';
import { Send, Plus, MessageSquare, Sparkles } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import { images } from '../assets/images';

const presetThreads = [
  {
    id: 'conv-1',
    title: 'CPU Scheduling & Round Robin',
    messages: [
      {
        sender: 'ai',
        text: 'Hello! I am your EduAdapt AI Tutor. Today we can explore Operating Systems, DBMS, DSA, or Computer Networks. What would you like to master?',
      },
      { sender: 'user', text: 'How does time quantum affect Round Robin scheduling?' },
      {
        sender: 'ai',
        text: 'Great question! If the time quantum q is very large, Round Robin behaves like FCFS. If q is too small, frequent context switches add overhead. Ideally, ~80% of CPU bursts should finish within one quantum.',
      },
    ],
  },
  {
    id: 'conv-2',
    title: 'DBMS 3NF vs BCNF Clarification',
    messages: [
      {
        sender: 'user',
        text: 'When is a table in 3NF but NOT in BCNF?',
      },
      {
        sender: 'ai',
        text: 'When a functional dependency X -> Y has Y as a prime attribute (part of a candidate key), yet X itself is not a superkey. BCNF removes even those prime-attribute anomalies.',
      },
    ],
  },
];

const suggestedQuestions = [
  'Explain Banker’s Algorithm with a simple example',
  'Compare TCP vs UDP for real-time apps',
  'How does a B+ Tree speed up SQL range queries?',
  'Give me 3 interview questions on QuickSort',
];

export default function AITutor() {
  const [threads, setThreads] = useState(presetThreads);
  const [activeId, setActiveId] = useState(presetThreads[0].id);
  const [input, setInput] = useState('');

  const activeThread = threads.find((t) => t.id === activeId) || threads[0];

  const handleSend = (text) => {
    const q = text.trim();
    if (!q) return;
    const reply = `Here is a structured breakdown for "${q}":\n1) Core Intuition: Focus on the underlying mechanism and trade-offs.\n2) Exam Key Point: Highlight time complexity or protocol/algorithm invariants.\n3) Next Step: Try a 3-question check in Quizzes & Tests to lock it in!`;

    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? {
              ...t,
              messages: [
                ...t.messages,
                { sender: 'user', text: q },
                { sender: 'ai', text: reply },
              ],
            }
          : t
      )
    );
    setInput('');
  };

  const startNewChat = () => {
    const newThread = {
      id: `conv-${Date.now()}`,
      title: `Study Session #${threads.length + 1}`,
      messages: [
        {
          sender: 'ai',
          text: 'New study session started! Ask me any computer science or IT topic.',
        },
      ],
    };
    setThreads((prev) => [newThread, ...prev]);
    setActiveId(newThread.id);
  };

  return (
    <div>
      <PageHeader
        section="Main Navigation"
        title="AI Tutor"
        actions={
          <button type="button" className="btn btn-primary btn-sm" onClick={startNewChat}>
            <Plus size={15} /> New Conversation
          </button>
        }
      />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '270px minmax(0, 1fr)',
          gap: 18,
          alignItems: 'stretch',
        }}
      >
        {/* History Sidebar */}
        <div className="edu-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img
              src={images.robots.reading}
              alt="AI Tutor"
              className="illustration-contain"
              style={{ width: 46, height: 46 }}
            />
            <div>
              <strong style={{ fontSize: '0.95rem' }}>EduAdapt Tutor</strong>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                Conversation History
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {threads.map((th) => (
              <button
                key={th.id}
                type="button"
                onClick={() => setActiveId(th.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-color)',
                  background:
                    th.id === activeThread.id ? 'var(--color-lavender)' : 'var(--bg-surface-alt)',
                  color: th.id === activeThread.id ? 'var(--color-deep-navy)' : 'var(--text-primary)',
                  fontWeight: 700,
                  fontSize: '0.83rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <MessageSquare size={15} style={{ flexShrink: 0 }} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {th.title}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Chat Workspace */}
        <div
          className="edu-card"
          style={{ display: 'flex', flexDirection: 'column', minHeight: 500, gap: 14 }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingBottom: 12,
              borderBottom: '1px solid var(--border-color)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <img
                src={images.robots.waving}
                alt="AI Mascot"
                className="illustration-contain"
                style={{ width: 42, height: 42 }}
              />
              <div>
                <h2 style={{ fontSize: '1.05rem', fontWeight: 800 }}>{activeThread.title}</h2>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                  Simulated AI Mentor • Always ready to explain step by step
                </span>
              </div>
            </div>
            <span className="badge badge-mint">
              <Sparkles size={12} /> Interactive Demo
            </span>
          </div>

          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              overflowY: 'auto',
              paddingRight: 4,
            }}
          >
            {activeThread.messages.map((m, i) => (
              <div
                key={i}
                style={{
                  alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '78%',
                  padding: '12px 16px',
                  borderRadius: 18,
                  background:
                    m.sender === 'user' ? 'var(--color-deep-navy)' : 'var(--bg-surface-alt)',
                  color: m.sender === 'user' ? '#fff' : 'var(--text-primary)',
                  border: '1px solid var(--border-color)',
                  fontSize: '0.92rem',
                  whiteSpace: 'pre-line',
                }}
              >
                {m.text}
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {suggestedQuestions.map((sq) => (
              <button
                key={sq}
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => handleSend(sq)}
              >
                {sq}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
            style={{ display: 'flex', gap: 10 }}
          >
            <input
              type="text"
              className="input-field"
              placeholder="Ask AI Tutor about any concept, code snippet, or exam question..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">
              <Send size={16} /> Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
