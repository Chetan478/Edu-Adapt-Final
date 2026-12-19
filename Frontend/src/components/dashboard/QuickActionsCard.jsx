import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bot,
  FileText,
  ClipboardCheck,
  Video,
  Headphones,
  Languages,
} from 'lucide-react';
import Modal from '../common/Modal';

const actions = [
  { id: 'tutor', label: 'Ask AI Tutor', icon: Bot, bg: 'rgba(217, 199, 247, 0.45)', route: '/ai-tutor' },
  { id: 'notes', label: 'Generate Notes', icon: FileText, bg: 'rgba(183, 216, 247, 0.45)', route: '/notes-studio' },
  { id: 'quiz', label: 'Create Quiz', icon: ClipboardCheck, bg: 'rgba(201, 240, 229, 0.5)', route: '/quizzes' },
  { id: 'video', label: 'Generate Video', icon: Video, bg: 'rgba(255, 224, 210, 0.55)', route: '/video-lessons' },
  { id: 'audio', label: 'Generate Audio', icon: Headphones, bg: 'rgba(217, 199, 247, 0.38)', route: '/audio-studio' },
  { id: 'translate', label: 'Translate Content', icon: Languages, bg: 'rgba(183, 216, 247, 0.4)', route: null },
];

export default function QuickActionsCard() {
  const navigate = useNavigate();
  const [translateOpen, setTranslateOpen] = useState(false);
  const [sourceText, setSourceText] = useState(
    'Deadlock occurs when a set of processes are blocked because each process holds a resource and waits for another.'
  );
  const [targetLang, setTargetLang] = useState('Hindi');
  const [translated, setTranslated] = useState('');

  const handleTranslate = () => {
    const samples = {
      Hindi:
        'डेडलॉक तब होता है जब प्रक्रियाओं का एक समूह अवरुद्ध हो जाता है क्योंकि प्रत्येक प्रक्रिया एक संसाधन रखती है और दूसरे की प्रतीक्षा करती है।',
      Spanish:
        'El interbloqueo ocurre cuando un conjunto de procesos queda bloqueado porque cada proceso retiene un recurso y espera otro.',
      French:
        'Un interblocage se produit lorsqu’un ensemble de processus est bloqué car chaque processus détient une ressource et en attend une autre.',
      Tamil:
        'ஒவ்வொரு செயலும் ஒரு வளத்தை வைத்துக்கொண்டு மற்றொன்றுக்காக காத்திருக்கும்போது முடக்கம் (Deadlock) ஏற்படுகிறது.',
    };
    setTranslated(samples[targetLang] || `[${targetLang} Preview]: ${sourceText}`);
  };

  return (
    <div className="edu-card">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <h2 style={{ fontSize: '1.08rem', fontWeight: 800 }}>Quick Actions</h2>
        <span className="badge badge-peach">AI Studio</span>
      </div>

      <div className="quick-actions-grid">
        {actions.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              className="quick-action-tile"
              style={{ background: item.bg }}
              onClick={() => {
                if (item.route) navigate(item.route);
                else setTranslateOpen(true);
              }}
            >
              <span
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 10,
                  background: 'var(--bg-surface)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  color: 'var(--color-deep-navy)',
                }}
              >
                <Icon size={16} />
              </span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      <Modal
        isOpen={translateOpen}
        onClose={() => setTranslateOpen(false)}
        title="Translate Study Content (Preview)"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Study Snippet</label>
            <textarea
              className="textarea-field"
              rows={3}
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Target Language</label>
            <select
              className="select-field"
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
            >
              <option value="Hindi">Hindi</option>
              <option value="Spanish">Spanish</option>
              <option value="French">French</option>
              <option value="Tamil">Tamil</option>
            </select>
          </div>
          <button type="button" className="btn btn-primary" onClick={handleTranslate}>
            Preview Translation
          </button>
          {translated && (
            <div
              style={{
                padding: 14,
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-surface-alt)',
                border: '1px solid var(--border-color)',
                fontSize: '0.9rem',
              }}
            >
              <strong style={{ display: 'block', marginBottom: 4 }}>{targetLang} Output:</strong>
              {translated}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
