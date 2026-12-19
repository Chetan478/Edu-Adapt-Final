import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  GraduationCap,
  FolderOpen,
  Bot,
  BookOpen,
  Gamepad2,
  CalendarDays,
  Headphones,
  PlayCircle,
  FileText,
  Layers,
  BarChart3,
  Compass,
  Settings,
  ClipboardCheck,
  Code2,
  GitBranch,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { navigationSections } from '../../data/navigation';
import { images } from '../../assets/images';
import { useAuth } from '../../hooks/useAuth';
import StudentIllustration from '../illustrations/StudentIllustration';

const iconMap = {
  LayoutDashboard,
  GraduationCap,
  FolderOpen,
  Bot,
  BookOpen,
  Gamepad2,
  CalendarDays,
  Headphones,
  PlayCircle,
  FileText,
  Layers,
  BarChart3,
  Compass,
  Settings,
  ClipboardCheck,
  Code2,
  GitBranch,
};

export default function Sidebar({ collapsed, onToggleCollapse, onCloseMobile }) {
  const { user } = useAuth();
  const [openSections, setOpenSections] = useState({
    'main-navigation': true,
    'study-tools': true,
    'progress-settings': true,
    'learning-practice': true,
  });

  const toggleSection = (id) => {
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <aside className="app-sidebar" aria-label="Primary Sidebar Navigation">
      <div className="sidebar-brand">
        <Link to="/dashboard" className="sidebar-logo-link" onClick={onCloseMobile}>
          <img
            src={images.logo}
            alt="EduAdapt AI Logo"
            className="sidebar-logo-img"
            style={{ height: collapsed ? 34 : 44 }}
          />
        </Link>
        <button
          type="button"
          className="sidebar-collapse-btn"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      <nav className="sidebar-scroll" aria-label="Modules">
        {navigationSections.map((section) => {
          const isOpen = openSections[section.id];
          return (
            <div className="nav-section" key={section.id}>
              <button
                type="button"
                className="nav-section-header"
                onClick={() => toggleSection(section.id)}
                aria-expanded={isOpen}
              >
                <span>{section.title}</span>
                <ChevronDown
                  size={13}
                  style={{
                    transform: isOpen ? 'rotate(0deg)' : 'rotate(-90deg)',
                    transition: 'transform 160ms ease',
                  }}
                />
              </button>

              {(isOpen || collapsed) && (
                <div className="nav-section-items">
                  {section.items.map((item) => {
                    const Icon = iconMap[item.icon] || BookOpen;
                    return (
                      <NavLink
                        key={item.id}
                        to={item.path}
                        onClick={onCloseMobile}
                        title={collapsed ? item.label : undefined}
                        className={({ isActive }) =>
                          `nav-item-link ${isActive ? 'active' : ''}`
                        }
                      >
                        <Icon size={18} className="nav-item-icon" />
                        <span className="nav-item-label">{item.label}</span>
                        {item.badge && (
                          <span
                            className={`nav-pill-tag ${
                              item.badge === 'NEW'
                                ? 'nav-pill-tag--new'
                                : 'nav-pill-tag--beta'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </NavLink>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <StudentIllustration variant="avatar" className="sidebar-avatar" />
        <div className="sidebar-user-meta">
          <div className="sidebar-user-name">{user.name}</div>
          <div className="sidebar-user-role">{user.role || 'Student'}</div>
        </div>
        <Link
          to="/settings"
          onClick={onCloseMobile}
          className="icon-btn sidebar-settings-link"
          style={{ width: 34, height: 34 }}
          aria-label="Open Settings"
          title="Settings"
        >
          <Settings size={16} />
        </Link>
      </div>
    </aside>
  );
}
