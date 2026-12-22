import { useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import {
  Home,
  GraduationCap,
  BookOpen,
  Code2,
  Database,
  Network,
  Layers3,
  Terminal,
  Cloud,
  GitBranch,
  Bot,
  PlayCircle,
  Headphones,
  GitFork,
  Layers,
  BarChart3,
  Compass,
  Settings,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { navigationSections } from '../../data/navigation';
import { images } from '../../assets/images';
import { useAuth } from '../../hooks/useAuth';
import StudentIllustration from '../illustrations/StudentIllustration';

const iconMap = {
  Home,
  GraduationCap,
  BookOpen,
  Code2,
  Database,
  Network,
  Layers3,
  Terminal,
  Cloud,
  GitBranch,
  Bot,
  PlayCircle,
  Headphones,
  GitFork,
  Layers,
  BarChart3,
  Compass,
  Settings,
};

export default function Sidebar({ collapsed, onToggleCollapse, onCloseMobile }) {
  const { user } = useAuth();
  const location = useLocation();
  const [openSections, setOpenSections] = useState({
    home: true,
    'my-sets': true,
    'extra-curriculum': true,
    'learning-tools': true,
    'progress-settings': true,
  });
  const [openGroups, setOpenGroups] = useState({
    'subjects-group': true,
  });

  const toggleSection = (id) => {
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleGroup = (id) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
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

                    if (item.children?.length) {
                      const groupOpen = openGroups[item.id] ?? true;
                      const anyChildActive = item.children.some((c) =>
                        location.pathname.startsWith(c.path)
                      );

                      return (
                        <div key={item.id} className="nav-nested-group">
                          <button
                            type="button"
                            className={`nav-item-link nav-group-toggle ${anyChildActive ? 'group-active' : ''}`}
                            onClick={() => toggleGroup(item.id)}
                            aria-expanded={groupOpen}
                            title={collapsed ? item.label : undefined}
                          >
                            <Icon size={18} className="nav-item-icon" />
                            <span className="nav-item-label">{item.label}</span>
                            {!collapsed && (
                              <ChevronDown
                                size={14}
                                style={{
                                  marginLeft: 'auto',
                                  transform: groupOpen ? 'rotate(0deg)' : 'rotate(-90deg)',
                                  transition: 'transform 160ms ease',
                                }}
                              />
                            )}
                          </button>

                          {(groupOpen || collapsed) && (
                            <div className="nav-nested-children">
                              {item.children.map((child) => {
                                const ChildIcon = iconMap[child.icon] || BookOpen;
                                return (
                                  <NavLink
                                    key={child.id}
                                    to={child.path}
                                    onClick={onCloseMobile}
                                    title={collapsed ? child.label : undefined}
                                    className={({ isActive }) =>
                                      `nav-item-link nav-subitem-link ${isActive ? 'active' : ''}`
                                    }
                                  >
                                    <ChildIcon size={15} className="nav-item-icon" />
                                    <span className="nav-item-label">{child.label}</span>
                                  </NavLink>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    }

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
