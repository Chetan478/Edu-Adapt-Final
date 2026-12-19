import { createContext, useState, useEffect } from 'react';

export const AccessibilityContext = createContext(null);

const A11Y_STORAGE_KEY = 'eduadapt_accessibility';

const defaultA11y = {
  fontScale: 1, // 0.85 to 1.3
  contrastMode: 'default', // 'default' | 'high' | 'dark-contrast'
  lineHeight: 1.6, // 1.4 | 1.6 | 1.9
  letterSpacing: 0, // 0 | 0.03 | 0.06
  largeCursor: false,
  keyboardHints: true,
};

export function AccessibilityProvider({ children }) {
  const [a11y, setA11y] = useState(() => {
    try {
      const saved = localStorage.getItem(A11Y_STORAGE_KEY);
      if (saved) {
        return { ...defaultA11y, ...JSON.parse(saved) };
      }
    } catch {
      // Fallback
    }
    return defaultA11y;
  });

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--font-scale', String(a11y.fontScale));
    root.style.setProperty('--line-height-base', String(a11y.lineHeight));
    root.style.setProperty('--letter-spacing-base', `${a11y.letterSpacing}em`);

    if (a11y.contrastMode === 'default') {
      root.removeAttribute('data-contrast');
    } else {
      root.setAttribute('data-contrast', a11y.contrastMode);
    }

    if (a11y.largeCursor) {
      document.body.classList.add('large-cursor');
    } else {
      document.body.classList.remove('large-cursor');
    }

    try {
      localStorage.setItem(A11Y_STORAGE_KEY, JSON.stringify(a11y));
    } catch {
      // Ignore
    }
  }, [a11y]);

  const increaseFontSize = () => {
    setA11y((prev) => ({
      ...prev,
      fontScale: Math.min(1.3, Number((prev.fontScale + 0.05).toFixed(2))),
    }));
  };

  const decreaseFontSize = () => {
    setA11y((prev) => ({
      ...prev,
      fontScale: Math.max(0.85, Number((prev.fontScale - 0.05).toFixed(2))),
    }));
  };

  const updateA11y = (updates) => {
    setA11y((prev) => ({ ...prev, ...updates }));
  };

  const resetA11y = () => {
    setA11y(defaultA11y);
  };

  return (
    <AccessibilityContext.Provider
      value={{
        a11y,
        increaseFontSize,
        decreaseFontSize,
        updateA11y,
        resetA11y,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
}
