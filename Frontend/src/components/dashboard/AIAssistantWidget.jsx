import { useState } from 'react';
import { Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import { images } from '../../assets/images';

const suggested = [
  'Explain CPU scheduling vs paging',
  'Difference between 3NF and BCNF?',
  'Summarize TCP 3-way handshake',
];

export default function AIAssistantWidget() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: "Hi! I'm your AI Tutor. Ask me anything, and I'll explain it step by step.",
    },
  ]);

  const sendQuestion = (questionText) => {
    const q = questionText.trim();
    if (!q) return;
    setMessages((prev) => [
      ...prev,
      { sender: 'user', text: q },
      {
        sender: 'ai',
        text: `Great question on "${q}"! In brief: break the concept into core rules, trace a small example, and test yourself with a 3-question mini quiz in AI Tutor.`,
      },
    ]);
    setInput('');
  };

  return (
    <div className="edu-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <img
            src={images.uiElements.chatBubble}
            alt=""
            style={{ width: 24, height: 24, objectFit: 'contain' }}
          />
          <h2 style={{ fontSize: '1.08rem', fontWeight: 800 }}>AI Learning Assistant</h2>
        </div>
        <Link
          to="/ai-tutor"
          style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-lavender-deep)' }}
        >
          Full Workspace →
        </Link>
      </div>

      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12 }}>
        <img
          src={images.robots.waving}
          alt="AI Robot Mascot"
          className="illustration-contain"
          style={{ width: 92, height: 92, flexShrink: 0 }}
        />

        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            maxHeight: 150,
            overflowY: 'auto',
          }}
        >
          {messages.map((msg, idx) => (
            <div
              key={idx}
              style={{
                alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                background:
                  msg.sender === 'user' ? 'var(--color-deep-navy)' : 'var(--bg-surface-alt)',
                color: msg.sender === 'user' ? '#fff' : 'var(--text-primary)',
                border: '1px solid var(--border-color)',
                padding: '9px 12px',
                borderRadius: 14,
                fontSize: '0.84rem',
                maxWidth: '94%',
              }}
            >
              {msg.text}
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {suggested.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => sendQuestion(s)}
            style={{
              border: '1px solid var(--border-color)',
              background: 'var(--bg-surface-alt)',
              color: 'var(--text-secondary)',
              borderRadius: 'var(--radius-full)',
              padding: '4px 10px',
              fontSize: '0.74rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {s}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendQuestion(input);
        }}
        style={{ display: 'flex', gap: 8 }}
      >
        <input
          type="text"
          className="input-field"
          style={{ borderRadius: 'var(--radius-full)', padding: '9px 14px', fontSize: '0.86rem' }}
          placeholder="Type your question..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button
          type="submit"
          className="icon-btn"
          style={{
            background: 'var(--color-deep-navy)',
            color: '#fff',
            width: 42,
            height: 42,
            flexShrink: 0,
          }}
          aria-label="Send message to AI Tutor"
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}
