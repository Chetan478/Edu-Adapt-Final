import { useState } from 'react';
import {
  Eye,
  Minus,
  Plus,
  RotateCcw,
  Sun,
  Moon,
  MousePointer2,
  Keyboard,
} from 'lucide-react';
import Modal from '../common/Modal';
import GenderSelectionCards from '../illustrations/GenderSelectionCards';
import { useAccessibility } from '../../hooks/useAccessibility';
import { useTheme } from '../../context/ThemeContext';
import { usePreferences } from '../../hooks/usePreferences';

export default function AccessibilityPanel({ isOpen, onClose }) {
  const { a11y, increaseFontSize, decreaseFontSize, updateA11y, resetA11y } =
    useAccessibility();
  const { theme, setTheme } = useTheme();
  const { preferences, setGenderIllustration, saving } = usePreferences();
  const [mascotError, setMascotError] = useState('');

  const handleMascotChange = async (gender) => {
    if (saving || gender === preferences.genderIllustration) return;
    setMascotError('');
    try {
      await setGenderIllustration(gender);
    } catch (err) {
      setMascotError(err.message || 'Unable to save mascot preference.');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Accessibility & Personalization"
      maxWidth={540}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {/* Font Size */}
        <div
          className="edu-card"
          style={{ padding: 14, background: 'var(--bg-surface-alt)' }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 8,
            }}
          >
            <strong style={{ fontSize: '0.92rem' }}>Text & Font Size</strong>
            <span className="badge badge-lavender">
              {Math.round(a11y.fontScale * 100)}%
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={decreaseFontSize}
              aria-label="Decrease font size"
            >
              <Minus size={15} /> Decrease
            </button>
            <div className="progress-track" style={{ flex: 1 }}>
              <div
                className="progress-fill"
                style={{
                  width: `${((a11y.fontScale - 0.85) / 0.45) * 100}%`,
                  background: 'var(--color-lavender-deep)',
                }}
              />
            </div>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={increaseFontSize}
              aria-label="Increase font size"
            >
              <Plus size={15} /> Increase
            </button>
          </div>
        </div>

        {/* Contrast & Theme */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div className="form-group">
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Eye size={15} /> Contrast Mode
            </label>
            <select
              className="select-field"
              value={a11y.contrastMode}
              onChange={(e) => updateA11y({ contrastMode: e.target.value })}
            >
              <option value="default">Standard Soft Pastel</option>
              <option value="high">High Contrast (Light)</option>
              <option value="dark-contrast">Dark High Contrast</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Appearance Theme</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className={`btn btn-sm ${theme === 'light' ? 'btn-primary' : 'btn-outline'}`}
                style={{ flex: 1 }}
                onClick={() => setTheme('light')}
              >
                <Sun size={15} /> Light
              </button>
              <button
                type="button"
                className={`btn btn-sm ${theme === 'dark' ? 'btn-primary' : 'btn-outline'}`}
                style={{ flex: 1 }}
                onClick={() => setTheme('dark')}
              >
                <Moon size={15} /> Dark
              </button>
            </div>
          </div>
        </div>

        {/* Line height & Letter spacing */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div className="form-group">
            <label className="form-label">Line Height</label>
            <select
              className="select-field"
              value={a11y.lineHeight}
              onChange={(e) => updateA11y({ lineHeight: Number(e.target.value) })}
            >
              <option value={1.4}>Compact (1.4)</option>
              <option value={1.6}>Comfortable (1.6)</option>
              <option value={1.9}>Relaxed (1.9)</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Text Spacing</label>
            <select
              className="select-field"
              value={a11y.letterSpacing}
              onChange={(e) => updateA11y({ letterSpacing: Number(e.target.value) })}
            >
              <option value={0}>Standard (0em)</option>
              <option value={0.03}>Wide (+0.03em)</option>
              <option value={0.06}>Extra Wide (+0.06em)</option>
            </select>
          </div>
        </div>

        {/* Toggles */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 14px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-color)',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, fontSize: '0.9rem' }}>
              <MousePointer2 size={16} /> Large High-Visibility Cursor
            </span>
            <label className="switch">
              <input
                type="checkbox"
                checked={a11y.largeCursor}
                onChange={(e) => updateA11y({ largeCursor: e.target.checked })}
              />
              <span className="switch-slider" />
            </label>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 14px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-color)',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, fontSize: '0.9rem' }}>
              <Keyboard size={16} /> Keyboard Navigation Shortcuts (Press / to Search)
            </span>
            <label className="switch">
              <input
                type="checkbox"
                checked={a11y.keyboardHints}
                onChange={(e) => updateA11y({ keyboardHints: e.target.checked })}
              />
              <span className="switch-slider" />
            </label>
          </div>
        </div>

        {/* Welcome Illustration Preference */}
        <div>
          <p className="form-label" style={{ marginBottom: 8 }}>
            Welcome Banner Mascot Illustration
          </p>
          <fieldset disabled={saving} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
            <GenderSelectionCards
              value={preferences.genderIllustration}
              onChange={handleMascotChange}
            />
          </fieldset>
          {saving && <small role="status">Saving preference...</small>}
          {mascotError && <small role="alert" style={{ display: 'block', color: '#D64545' }}>{mascotError}</small>}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={resetA11y}>
            <RotateCcw size={14} /> Reset Accessibility
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </Modal>
  );
}
