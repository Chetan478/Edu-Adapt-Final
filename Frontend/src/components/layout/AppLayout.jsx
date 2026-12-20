import { useState } from 'react';
import Sidebar from './Sidebar';
import TopHeader from './TopHeader';
import AccessibilityPanel from '../accessibility/AccessibilityPanel';
import FloatingAITutor from '../ai/FloatingAITutor';

export default function AppLayout({ children }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [a11yOpen, setA11yOpen] = useState(false);

  return (
    <div
      className={`app-shell ${sidebarCollapsed ? 'sidebar-collapsed' : ''} ${
        mobileDrawerOpen ? 'mobile-drawer-open' : ''
      }`}
    >
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        onCloseMobile={() => setMobileDrawerOpen(false)}
      />

      <div
        className="sidebar-backdrop"
        onClick={() => setMobileDrawerOpen(false)}
        aria-hidden="true"
      />

      <div className="app-main-wrap">
        <TopHeader
          onOpenMobileMenu={() => setMobileDrawerOpen(true)}
          onOpenAccessibility={() => setA11yOpen(true)}
        />

        <main id="main-content" className="app-content">
          {children}
        </main>
      </div>

      <AccessibilityPanel isOpen={a11yOpen} onClose={() => setA11yOpen(false)} />
      <FloatingAITutor />
    </div>
  );
}
