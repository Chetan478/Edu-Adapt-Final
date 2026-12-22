import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Maximize2, Minus, Send, Square, X } from 'lucide-react';
import { useAITutor, SUGGESTED_PROMPTS, WELCOME_MESSAGE } from '../../context/AITutorContext';
import { images } from '../../assets/images';
import MarkdownMessage from './MarkdownMessage';

export default function FloatingAITutor() {
  const {
    activeConversation,
    messages,
    sending,
    streamingContent,
    error,
    floatingOpen,
    setFloatingOpen,
    floatingMinimized,
    setFloatingMinimized,
    sendMessage,
    stopStreaming,
  } = useAITutor();
  const [draft, setDraft] = useState('');
  const endRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (floatingOpen && !floatingMinimized) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, streamingContent, floatingOpen, floatingMinimized]);

  // Hide the floating launcher when already on the full-page AI Tutor workspace
  const onFullTutorPage = location.pathname === '/ai-tutor';
  if (onFullTutorPage) return null;

  const handleSend = async (text) => {
    const clean = (text ?? draft).trim();
    if (!clean || sending) return;
    setDraft('');
    await sendMessage(clean);
  };

  if (!floatingOpen) {
    return (
      <div className="floating-tutor-anchor">
        <button
          type="button"
          className="floating-tutor-fab"
          onClick={() => {
            setFloatingOpen(true);
            setFloatingMinimized(false);
          }}
          aria-label="Ask AI Tutor"
          title="Ask AI Tutor"
        >
          <img src={images.robots.waving} alt="AI Tutor" className="floating-tutor-fab-img" />
          <span className="floating-tutor-tooltip" role="tooltip">Ask AI Tutor</span>
        </button>
      </div>
    );
  }

  return (
    <div className={`floating-tutor-window ${floatingMinimized ? 'is-minimized' : ''}`} role="dialog" aria-label="AI Tutor Assistant">
      <div className="floating-tutor-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
          <img src={images.robots.waving} alt="" style={{ width: 32, height: 32, objectFit: 'contain', flexShrink: 0 }} />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: '0.9rem', lineHeight: 1.2 }}>AI Tutor</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {activeConversation?.title || 'Normal Chat'}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <button
            type="button"
            className="floating-icon-btn"
            title="Open Full AI Tutor"
            aria-label="Open Full AI Tutor"
            onClick={() => {
              setFloatingOpen(false);
              navigate('/ai-tutor');
            }}
          >
            <Maximize2 size={14} />
          </button>
          <button
            type="button"
            className="floating-icon-btn"
            title={floatingMinimized ? 'Restore' : 'Minimize'}
            aria-label={floatingMinimized ? 'Restore chat' : 'Minimize chat'}
            onClick={() => setFloatingMinimized((m) => !m)}
          >
            <Minus size={15} />
          </button>
          <button
            type="button"
            className="floating-icon-btn"
            title="Close"
            aria-label="Close AI Tutor"
            onClick={() => setFloatingOpen(false)}
          >
            <X size={15} />
          </button>
        </div>
      </div>

      {!floatingMinimized && (
        <>
          <div className="floating-tutor-body">
            {messages.length === 0 && !streamingContent && (
              <div className="floating-tutor-welcome">
                <img src={images.robots.thinking} alt="" style={{ width: 62, height: 62, objectFit: 'contain' }} />
                <p style={{ fontWeight: 700, fontSize: '0.88rem', textAlign: 'center' }}>
                  {WELCOME_MESSAGE}
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center', marginTop: 4 }}>
                  {SUGGESTED_PROMPTS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      className="floating-prompt-chip"
                      onClick={() => handleSend(p)}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m) => (
              <div
                key={m.id}
                className={`tutor-msg ${m.role === 'user' ? 'tutor-msg--user' : 'tutor-msg--ai'}`}
              >
                {m.role === 'user' ? (
                  <div style={{ whiteSpace: 'pre-wrap' }}>{m.content}</div>
                ) : (
                  <MarkdownMessage content={m.content} />
                )}
              </div>
            ))}

            {streamingContent && (
              <div className="tutor-msg tutor-msg--ai">
                <MarkdownMessage content={streamingContent} />
              </div>
            )}

            {sending && !streamingContent && (
              <div className="tutor-msg tutor-msg--ai tutor-typing">
                <span /><span /><span />
              </div>
            )}

            {error && (
              <div role="alert" className="tutor-error-banner">
                {error}
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            className="floating-tutor-input-row"
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
          >
            <input
              type="text"
              className="input-field"
              style={{ borderRadius: 'var(--radius-full)', padding: '9px 14px', fontSize: '0.85rem' }}
              placeholder="Ask a question..."
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
            {sending ? (
              <button type="button" className="icon-btn" onClick={stopStreaming} aria-label="Stop response" title="Stop">
                <Square size={14} />
              </button>
            ) : (
              <button
                type="submit"
                className="icon-btn"
                style={{ background: 'var(--color-deep-navy)', color: '#fff' }}
                aria-label="Send message"
                disabled={!draft.trim()}
              >
                <Send size={15} />
              </button>
            )}
          </form>
        </>
      )}
    </div>
  );
}
