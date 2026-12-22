import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu,
  Search,
  Sun,
  Moon,
  Accessibility,
  Bell,
  ChevronDown,
  LogOut,
  Settings,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../hooks/useAuth';
import { useAccessibility } from '../../hooks/useAccessibility';
import { allNavItems } from '../../data/navigation';
import { subjectsCatalog } from '../../data/subjectsCatalog';
import StudentIllustration from '../illustrations/StudentIllustration';

export default function TopHeader({ onOpenMobileMenu, onOpenAccessibility }) {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const { increaseFontSize, decreaseFontSize, a11y } = useAccessibility();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const searchInputRef = useRef(null);
  const notifRef = useRef(null);
  const profileRef = useRef(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifs(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchMatches = query.trim()
    ? [
        ...allNavItems
          .filter((item) => item.label.toLowerCase().includes(query.toLowerCase()))
          .map((item) => ({
            id: item.id,
            title: item.label,
            subtitle: item.sectionTitle,
            path: item.path,
          })),
        ...subjectsCatalog
          .filter(
            (sub) =>
              sub.name.toLowerCase().includes(query.toLowerCase()) ||
              sub.currentTopic.toLowerCase().includes(query.toLowerCase())
          )
          .map((sub) => ({
            id: sub.slug,
            title: sub.name,
            subtitle: `Subject • ${sub.currentTopic}`,
            path: `/subjects/${sub.slug}`,
          })),
      ].slice(0, 7)
    : [];

  const handleSelectResult = (path) => {
    setQuery('');
    setSearchFocused(false);
    navigate(path);
  };

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);
    setLogoutError('');

    try {
      await logout();
      setShowProfileMenu(false);
      navigate('/login', { replace: true });
    } catch {
      setLogoutError('Unable to log out. Please try again.');
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header className="app-header">
      <div className="header-left">
        <button
          type="button"
          className="icon-btn mobile-menu-btn"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        <div className="global-search-wrap">
          <Search size={17} className="global-search-icon" />
          <input
            ref={searchInputRef}
            type="search"
            className="global-search-input"
            placeholder="Search topics, modules, notes, courses..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
            aria-label="Global search"
          />
          {a11y.keyboardHints && <span className="search-kbd">/</span>}

          {searchFocused && query.trim() && (
            <div className="search-results-dropdown" role="listbox">
              {searchMatches.length === 0 ? (
                <div style={{ padding: 12, fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                  No matching topics or modules found for "{query}".
                </div>
              ) : (
                searchMatches.map((res) => (
                  <button
                    key={res.id}
                    type="button"
                    onMouseDown={() => handleSelectResult(res.path)}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      background: 'transparent',
                      border: 'none',
                      padding: '9px 12px',
                      borderRadius: 'var(--radius-sm)',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      color: 'var(--text-primary)',
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.background = 'var(--bg-pill)')
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.background = 'transparent')
                    }
                  >
                    <strong style={{ fontSize: '0.88rem' }}>{res.title}</strong>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {res.subtitle}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      <div className="header-actions">
        {/* Font Size Controls */}
        <div className="font-control-pill" role="group" aria-label="Font size controls">
          <button
            type="button"
            className="font-control-btn"
            onClick={decreaseFontSize}
            title="Decrease font size"
            aria-label="Decrease font size"
          >
            A-
          </button>
          <button
            type="button"
            className="font-control-btn"
            onClick={increaseFontSize}
            title="Increase font size"
            aria-label="Increase font size"
          >
            A+
          </button>
        </div>

        {/* Accessibility Shortcut */}
        <button
          type="button"
          className="icon-btn"
          onClick={onOpenAccessibility}
          aria-label="Open accessibility settings"
          title="Accessibility Panel"
        >
          <Accessibility size={18} />
        </button>

        {/* Theme Toggle */}
        <button
          type="button"
          className="icon-btn"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
          title="Toggle Theme"
        >
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        {/* Notifications */}
        <div style={{ position: 'relative' }} ref={notifRef}>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setShowNotifs((p) => !p)}
            aria-label="Notifications"
            aria-expanded={showNotifs}
          >
            <Bell size={18} />
            <span className="notif-dot" />
          </button>

          {showNotifs && (
            <div className="dropdown-panel">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '6px 8px 10px',
                  borderBottom: '1px solid var(--border-color)',
                }}
              >
                <strong style={{ fontSize: '0.9rem' }}>Study Notifications</strong>
                <span className="badge badge-lavender">3 New</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
                <div style={{ padding: 8, borderRadius: 10, background: 'var(--bg-surface-alt)', fontSize: '0.82rem' }}>
                  <strong>Operating Systems Quiz</strong> is ready to review.
                </div>
                <div style={{ padding: 8, borderRadius: 10, background: 'var(--bg-surface-alt)', fontSize: '0.82rem' }}>
                  <strong>6-day streak!</strong> Complete 1 more task today.
                </div>
                <div style={{ padding: 8, borderRadius: 10, background: 'var(--bg-surface-alt)', fontSize: '0.82rem' }}>
                  <strong>AI Tutor</strong> generated your DBMS summary notes.
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Profile Dropdown */}
        <div style={{ position: 'relative' }} ref={profileRef}>
          <button
            type="button"
            className="profile-trigger"
            onClick={() => setShowProfileMenu((p) => !p)}
            aria-expanded={showProfileMenu}
          >
            <StudentIllustration variant="avatar" className="profile-trigger-avatar" />
            <span className="profile-trigger-name">{user.name}</span>
            <ChevronDown size={15} />
          </button>

          {showProfileMenu && (
            <div className="dropdown-panel" style={{ width: 230 }}>
              <div style={{ padding: '6px 10px 10px', borderBottom: '1px solid var(--border-color)' }}>
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{user.name}</div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{user.email}</div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 6 }}>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ justifyContent: 'flex-start' }}
                  onClick={() => {
                    setShowProfileMenu(false);
                    navigate('/settings');
                  }}
                >
                  <Settings size={15} /> Profile & Settings
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ justifyContent: 'flex-start' }}
                  onClick={() => {
                    setShowProfileMenu(false);
                    navigate('/onboarding');
                  }}
                >
                  <Sparkles size={15} /> Personalize Mascot
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ justifyContent: 'flex-start' }}
                  onClick={() => {
                    setShowProfileMenu(false);
                    onOpenAccessibility();
                  }}
                >
                  <UserCheck size={15} /> Accessibility
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ justifyContent: 'flex-start', color: '#D64545' }}
                  onClick={handleLogout}
                  disabled={loggingOut}
                >
                  <LogOut size={15} />
                  {loggingOut ? 'Logging out...' : 'Logout'}
                </button>

                {logoutError && (
                  <small role="alert" style={{ color: '#D64545' }}>
                    {logoutError}
                  </small>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
