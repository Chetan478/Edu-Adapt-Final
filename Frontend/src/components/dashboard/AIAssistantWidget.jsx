import { useState } from 'react';
import { Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import { images } from '../../assets/images';
import { useAITutor, WELCOME_MESSAGE } from '../../context/AITutorContext';

const suggested = [
  'Explain 3NF vs BCNF',
  'Java HashMap internals',
  'TCP 3-way handshake',
];

export default function AIAssistantWidget() {
  const { messages, streamingContent, sending, sendMessage } = useAITutor();
  const [input, setInput] = useState('');

  const recentMessages = messages.slice(-4);

  const handleSubmit = async (text) => {
    const q = (text ?? input).trim();
    if (!q || sending) return;
    setInput('');
    await sendMessage(q);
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
          style={{ width: 84, height: 84, flexShrink: 0 }}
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
          {recentMessages.length === 0 && !streamingContent ? (
            <div className="tutor-msg tutor-msg--ai" style={{ fontSize: '0.84rem' }}>
              {WELCOME_MESSAGE}
            </div>
          ) : (
            recentMessages.map((msg) => (
              <div
                key={msg.id}
                style={{
                  alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                  background: msg.role === 'user' ? 'var(--color-deep-navy)' : 'var(--bg-surface-alt)',
                  color: msg.role === 'user' ? '#fff' : 'var(--text-primary)',
                  border: '1px solid var(--border-color)',
                  padding: '8px 12px',
                  borderRadius: 14,
                  fontSize: '0.83rem',
                  maxWidth: '94%',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {msg.content.slice(0, 220)}{msg.content.length > 220 ? '...' : ''}
              </div>
            ))
          )}
          {streamingContent && (
            <div className="tutor-msg tutor-msg--ai" style={{ fontSize: '0.83rem' }}>
              {streamingContent.slice(0, 220)}
            </div>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {suggested.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => handleSubmit(s)}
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
          handleSubmit();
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
          disabled={sending}
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}
