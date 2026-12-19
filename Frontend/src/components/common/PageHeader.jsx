import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function PageHeader({ title, section, actions }) {
  return (
    <div className="page-header">
      <div className="page-title-wrap">
        {section && (
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link to="/dashboard">EduAdapt AI</Link>
            <ChevronRight size={13} />
            <span>{section}</span>
            <ChevronRight size={13} />
            <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{title}</span>
          </nav>
        )}
        <h1 className="page-title">{title}</h1>
      </div>
      {actions && <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>{actions}</div>}
    </div>
  );
}
