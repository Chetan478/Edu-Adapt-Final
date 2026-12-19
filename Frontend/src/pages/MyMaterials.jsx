import { useState } from 'react';
import { Search, Upload, Download, FilePlus2 } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Modal from '../components/common/Modal';
import { materialsData } from '../data/mockData';
import { images } from '../assets/images';

const fileTypes = ['All', 'PDF', 'DOCX', 'PPTX'];

export default function MyMaterials() {
  const [materials, setMaterials] = useState(materialsData);
  const [filterType, setFilterType] = useState('All');
  const [search, setSearch] = useState('');
  const [uploadOpen, setUploadOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState('PDF');
  const [newSubject, setNewSubject] = useState('Operating Systems');

  const iconByType = {
    PDF: images.icons.pdfFile,
    DOCX: images.icons.docFile,
    PPTX: images.icons.pptFile,
  };

  const filtered = materials.filter((m) => {
    const matchesType = filterType === 'All' || m.type === filterType;
    const matchesSearch =
      m.title.toLowerCase().includes(search.toLowerCase()) ||
      m.subject.toLowerCase().includes(search.toLowerCase());
    return matchesType && matchesSearch;
  });

  const handleUpload = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const ext = `.${newType.toLowerCase()}`;
    const cleanTitle = newTitle.trim().endsWith(ext) ? newTitle.trim() : `${newTitle.trim()}${ext}`;
    setMaterials((prev) => [
      {
        id: `mat-${Date.now()}`,
        title: cleanTitle,
        type: newType,
        subject: newSubject,
        size: '1.4 MB',
        updated: 'Just now',
        recent: true,
        icon: iconByType[newType] || images.icons.txtFile,
      },
      ...prev,
    ]);
    setNewTitle('');
    setUploadOpen(false);
  };

  return (
    <div>
      <PageHeader
        section="Main Navigation"
        title="My Materials"
        actions={
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setUploadOpen(true)}>
            <Upload size={15} /> Upload Material
          </button>
        }
      />

      {/* Upload Banner + Recent */}
      <div
        className="edu-card edu-card--lavender"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          marginBottom: 22,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <img
            src={images.icons.cloudUpload}
            alt="Upload materials"
            className="illustration-contain"
            style={{ width: 52, height: 52 }}
          />
          <div>
            <h2 style={{ fontSize: '1.08rem', fontWeight: 800 }}>
              Study Document Library ({materials.length} files)
            </h2>
          </div>
        </div>
        <button type="button" className="btn btn-outline" onClick={() => setUploadOpen(true)}>
          <FilePlus2 size={16} /> Add Study File
        </button>
      </div>

      {/* Filters & Search */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          marginBottom: 18,
        }}
      >
        <div className="tabs-row">
          {fileTypes.map((ft) => (
            <button
              key={ft}
              type="button"
              className={`tab-btn ${filterType === ft ? 'active' : ''}`}
              onClick={() => setFilterType(ft)}
            >
              {ft}
            </button>
          ))}
        </div>

        <div style={{ position: 'relative', minWidth: 260, flex: '0 1 320px' }}>
          <Search
            size={16}
            style={{
              position: 'absolute',
              left: 12,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)',
            }}
          />
          <input
            type="search"
            className="input-field"
            style={{ paddingLeft: 38 }}
            placeholder="Search files or subjects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Materials Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
          gap: 14,
        }}
      >
        {filtered.map((item) => (
          <div
            key={item.id}
            className="edu-card edu-card--interactive"
            style={{ display: 'flex', alignItems: 'center', gap: 14 }}
          >
            <img
              src={item.icon}
              alt={`${item.type} file`}
              className="illustration-contain"
              style={{ width: 52, height: 56, flexShrink: 0 }}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <span className="badge badge-blue">{item.type}</span>
                {item.recent && <span className="badge badge-mint">Recent</span>}
              </div>
              <h3
                style={{
                  fontSize: '0.92rem',
                  fontWeight: 800,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
                title={item.title}
              >
                {item.title}
              </h3>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
                {item.subject} • {item.size} • {item.updated}
              </p>
            </div>
            <button
              type="button"
              className="icon-btn"
              title="Preview / Download mockup"
              aria-label={`Download ${item.title}`}
              onClick={() => alert(`Previewing "${item.title}" in frontend demo mode.`)}
            >
              <Download size={16} />
            </button>
          </div>
        ))}
      </div>

      <Modal isOpen={uploadOpen} onClose={() => setUploadOpen(false)} title="Upload Study Material (Demo)">
        <form onSubmit={handleUpload} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Document Title</label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g., Compiler_Design_Lexical_Analysis"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              required
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">File Type</label>
              <select
                className="select-field"
                value={newType}
                onChange={(e) => setNewType(e.target.value)}
              >
                <option value="PDF">PDF Document</option>
                <option value="DOCX">DOCX Word File</option>
                <option value="PPTX">PPTX Presentation</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Subject</label>
              <select
                className="select-field"
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
              >
                <option>Operating Systems</option>
                <option>DBMS</option>
                <option>Data Structures</option>
                <option>Computer Networks</option>
                <option>Software Engineering</option>
              </select>
            </div>
          </div>
          <button type="submit" className="btn btn-primary">
            Add to Library
          </button>
        </form>
      </Modal>
    </div>
  );
}
