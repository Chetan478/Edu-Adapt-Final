import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckSquare,
  Download,
  Eye,
  FilePlus2,
  Folder,
  FolderInput,
  FolderPlus,
  Pencil,
  Search,
  Sparkles,
  Square,
  Trash2,
  Upload,
} from 'lucide-react';
import Modal from '../common/Modal';
import MarkdownMessage from '../ai/MarkdownMessage';
import { resourceApi } from '../../services/resourceService';
import { images } from '../../assets/images';

const FILE_TYPE_FILTERS = ['ALL', 'PDF', 'DOC', 'DOCX', 'PPT', 'PPTX', 'TXT', 'MD', 'IMAGE'];

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getFileIcon(fileType) {
  switch ((fileType || '').toUpperCase()) {
    case 'PDF': return images.icons.pdfFile;
    case 'DOC':
    case 'DOCX': return images.icons.docFile;
    case 'PPT':
    case 'PPTX': return images.icons.pptFile;
    case 'IMAGE': return images.icons.imageFile;
    case 'MD':
    case 'TXT':
    default: return images.icons.txtFile;
  }
}

export default function SubjectResourcesTab({ subject }) {
  const [section, setSection] = useState('GENERATED_NOTE');
  const [items, setItems] = useState([]);
  const [folders, setFolders] = useState([]);
  const [activeFolderId, setActiveFolderId] = useState('ALL');
  const [search, setSearch] = useState('');
  const [fileTypeFilter, setFileTypeFilter] = useState('ALL');
  const [topicFilter, setTopicFilter] = useState('ALL');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Multi-select for bulk operations
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkMoveFolderId, setBulkMoveFolderId] = useState('');

  // Upload state
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [uploadTopic, setUploadTopic] = useState('');
  const [dragOver, setDragOver] = useState(false);

  // Modals
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteTopic, setNoteTopic] = useState('');
  const [noteInstructions, setNoteInstructions] = useState('');
  const [generatingNote, setGeneratingNote] = useState(false);

  const [folderModalOpen, setFolderModalOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  const [renameTarget, setRenameTarget] = useState(null);
  const [renameValue, setRenameValue] = useState('');

  const [moveTarget, setMoveTarget] = useState(null);
  const [moveFolderId, setMoveFolderId] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [bulkDeleteConfirm, setBulkDeleteConfirm] = useState(false);

  const [previewItem, setPreviewItem] = useState(null);
  const [previewText, setPreviewText] = useState('');
  const [previewLoading, setPreviewLoading] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [resItems, resFolders] = await Promise.all([
        resourceApi.list(subject.slug, {
          type: section,
          q: search,
          fileType: section === 'UPLOADED_MATERIAL' ? fileTypeFilter : 'ALL',
          topic: topicFilter,
          folderId: section === 'UPLOADED_MATERIAL' ? activeFolderId : 'ALL',
        }),
        resourceApi.listFolders(subject.slug),
      ]);
      setItems(resItems);
      setFolders(resFolders);
      setSelectedIds([]);
    } catch (err) {
      setError(err.message || 'Unable to load resources.');
    } finally {
      setLoading(false);
    }
  }, [subject.slug, section, search, fileTypeFilter, topicFilter, activeFolderId]);

  useEffect(() => {
    setActiveFolderId('ALL');
    setSearch('');
    setFileTypeFilter('ALL');
    setTopicFilter('ALL');
    setSelectedIds([]);
  }, [subject.slug]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const showNotice = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 3200);
  };

  const subjectTopics = useMemo(() => {
    const list = [];
    for (const u of subject.syllabusUnits || []) {
      for (const t of u.topics || []) {
        list.push(t.name);
      }
    }
    return list;
  }, [subject.syllabusUnits]);

  const topicOptions = useMemo(() => {
    const set = new Set([...subjectTopics, ...items.map((i) => i.topic_name).filter(Boolean)]);
    return ['ALL', ...Array.from(set)];
  }, [subjectTopics, items]);

  const folderNameById = useMemo(() => {
    const map = {};
    for (const f of folders) map[f.id] = f.name;
    return map;
  }, [folders]);

  const handleFilesSelected = async (fileList) => {
    const arr = Array.from(fileList || []);
    if (!arr.length) return;
    setUploading(true);
    setError('');
    try {
      const targetFolder = activeFolderId !== 'ALL' && activeFolderId !== 0 ? activeFolderId : null;
      await resourceApi.uploadFiles(subject.slug, arr, {
        topicName: uploadTopic,
        folderId: targetFolder,
      });
      setUploadTopic('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      showNotice(`Uploaded ${arr.length} file(s) to ${subject.name}.`);
      await loadData();
    } catch (err) {
      setError(err.message || 'File upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleGenerateNote = async (e) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteTopic.trim()) return;
    setGeneratingNote(true);
    setError('');
    try {
      await resourceApi.createGeneratedNote(subject.slug, {
        title: noteTitle.trim(),
        topic_name: noteTopic.trim(),
        instructions: noteInstructions.trim(),
        use_ai: true,
      });
      setNoteModalOpen(false);
      setNoteTitle('');
      setNoteTopic('');
      setNoteInstructions('');
      showNotice(`Study notes generated and saved in ${subject.name}.`);
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to generate notes.');
    } finally {
      setGeneratingNote(false);
    }
  };

  const handleCreateFolder = async (e) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    setError('');
    try {
      await resourceApi.createFolder(subject.slug, newFolderName.trim());
      setNewFolderName('');
      setFolderModalOpen(false);
      showNotice('Folder created.');
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to create folder.');
    }
  };

  const handleRenameSubmit = async (e) => {
    e.preventDefault();
    if (!renameTarget || !renameValue.trim()) return;
    try {
      if (renameTarget.kind === 'folder') {
        await resourceApi.renameFolder(renameTarget.id, renameValue.trim());
      } else {
        await resourceApi.updateItem(renameTarget.id, { title: renameValue.trim() });
      }
      setRenameTarget(null);
      setRenameValue('');
      showNotice('Renamed successfully.');
      await loadData();
    } catch (err) {
      setError(err.message || 'Rename failed.');
    }
  };

  const handleMoveSubmit = async (e) => {
    e.preventDefault();
    if (!moveTarget) return;
    try {
      if (moveFolderId === '' || moveFolderId === 'ROOT') {
        await resourceApi.updateItem(moveTarget.id, { clear_folder: true });
      } else {
        await resourceApi.updateItem(moveTarget.id, { folder_id: Number(moveFolderId) });
      }
      setMoveTarget(null);
      setMoveFolderId('');
      showNotice('File moved.');
      await loadData();
    } catch (err) {
      setError(err.message || 'Move failed.');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.kind === 'folder') {
        await resourceApi.deleteFolder(deleteTarget.id);
        if (activeFolderId === deleteTarget.id) setActiveFolderId('ALL');
      } else {
        await resourceApi.deleteItem(deleteTarget.id);
      }
      setDeleteTarget(null);
      showNotice('Deleted.');
      await loadData();
    } catch (err) {
      setError(err.message || 'Delete failed.');
    }
  };

  const handleBulkMove = async () => {
    if (!selectedIds.length) return;
    try {
      await resourceApi.bulkAction(subject.slug, {
        action: 'move',
        resource_ids: selectedIds,
        folder_id: bulkMoveFolderId ? Number(bulkMoveFolderId) : null,
      });
      setBulkMoveFolderId('');
      showNotice(`Moved ${selectedIds.length} item(s).`);
      await loadData();
    } catch (err) {
      setError(err.message || 'Bulk move failed.');
    }
  };

  const handleBulkDelete = async () => {
    if (!selectedIds.length) return;
    try {
      await resourceApi.bulkAction(subject.slug, {
        action: 'delete',
        resource_ids: selectedIds,
      });
      setBulkDeleteConfirm(false);
      showNotice(`Deleted ${selectedIds.length} item(s).`);
      await loadData();
    } catch (err) {
      setError(err.message || 'Bulk delete failed.');
    }
  };

  const openPreview = async (item) => {
    setPreviewItem(item);
    setPreviewText('');
    if (item.file_type === 'MD' || item.file_type === 'TXT') {
      if (item.content_text) {
        setPreviewText(item.content_text);
      } else {
        setPreviewLoading(true);
        try {
          const text = await resourceApi.fetchPreviewText(item.id);
          setPreviewText(text);
        } catch {
          setPreviewText('Unable to preview this file.');
        } finally {
          setPreviewLoading(false);
        }
      }
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === items.length) setSelectedIds([]);
    else setSelectedIds(items.map((i) => i.id));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Exactly two primary categories */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div className="tabs-row">
          <button
            type="button"
            className={`tab-btn ${section === 'GENERATED_NOTE' ? 'active' : ''}`}
            onClick={() => setSection('GENERATED_NOTE')}
          >
            Generated Notes
          </button>
          <button
            type="button"
            className={`tab-btn ${section === 'UPLOADED_MATERIAL' ? 'active' : ''}`}
            onClick={() => setSection('UPLOADED_MATERIAL')}
          >
            Uploaded Materials
          </button>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {section === 'GENERATED_NOTE' ? (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setNoteModalOpen(true)}>
              <Sparkles size={15} /> Generate Note
            </button>
          ) : (
            <>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setFolderModalOpen(true)}>
                <FolderPlus size={15} /> New Folder
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                <Upload size={15} /> {uploading ? 'Uploading...' : 'Upload Files'}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.md,.png,.jpg,.jpeg,.webp,.gif"
                style={{ display: 'none' }}
                onChange={(e) => handleFilesSelected(e.target.files)}
              />
            </>
          )}
        </div>
      </div>

      {error && (
        <div role="alert" style={{ padding: '10px 14px', borderRadius: 12, background: '#FFEBEE', color: '#B71C1C', fontSize: '0.86rem', fontWeight: 600 }}>
          {error}
        </div>
      )}
      {notice && (
        <div role="status" style={{ padding: '10px 14px', borderRadius: 12, background: 'var(--color-mint-light)', color: 'var(--color-deep-navy)', fontSize: '0.86rem', fontWeight: 600 }}>
          {notice}
        </div>
      )}

      {/* Search & Filters */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 360 }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="search"
            className="input-field"
            style={{ paddingLeft: 36, paddingTop: 9, paddingBottom: 9 }}
            placeholder={`Search ${subject.name} ${section === 'GENERATED_NOTE' ? 'notes' : 'materials'}...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="select-field"
          style={{ width: 'auto', minWidth: 180, paddingTop: 9, paddingBottom: 9 }}
          value={topicFilter}
          onChange={(e) => setTopicFilter(e.target.value)}
          aria-label="Filter by topic"
        >
          {topicOptions.map((t) => (
            <option key={t} value={t}>
              {t === 'ALL' ? 'All Topics' : t}
            </option>
          ))}
        </select>

        {section === 'UPLOADED_MATERIAL' && (
          <select
            className="select-field"
            style={{ width: 'auto', minWidth: 140, paddingTop: 9, paddingBottom: 9 }}
            value={fileTypeFilter}
            onChange={(e) => setFileTypeFilter(e.target.value)}
            aria-label="Filter by file type"
          >
            {FILE_TYPE_FILTERS.map((ft) => (
              <option key={ft} value={ft}>
                {ft === 'ALL' ? 'All File Types' : ft}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Folders strip + Upload Dropzone for Uploaded Materials */}
      {section === 'UPLOADED_MATERIAL' && (
        <>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            <button
              type="button"
              className={`tab-btn ${activeFolderId === 'ALL' ? 'active' : ''}`}
              style={{ border: '1px solid var(--border-color)' }}
              onClick={() => setActiveFolderId('ALL')}
            >
              All Files
            </button>
            <button
              type="button"
              className={`tab-btn ${activeFolderId === 0 ? 'active' : ''}`}
              style={{ border: '1px solid var(--border-color)' }}
              onClick={() => setActiveFolderId(0)}
            >
              Unfiled
            </button>
            {folders.map((folder) => (
              <div key={folder.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
                <button
                  type="button"
                  className={`tab-btn ${activeFolderId === folder.id ? 'active' : ''}`}
                  style={{ border: '1px solid var(--border-color)', display: 'inline-flex', alignItems: 'center', gap: 6 }}
                  onClick={() => setActiveFolderId(folder.id)}
                >
                  <Folder size={13} /> {folder.name} ({folder.item_count})
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ padding: '4px 6px' }}
                  title="Rename folder"
                  aria-label={`Rename folder ${folder.name}`}
                  onClick={() => {
                    setRenameTarget({ kind: 'folder', id: folder.id });
                    setRenameValue(folder.name);
                  }}
                >
                  <Pencil size={12} />
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ padding: '4px 6px', color: '#D64545' }}
                  title="Delete folder"
                  aria-label={`Delete folder ${folder.name}`}
                  onClick={() => setDeleteTarget({ kind: 'folder', id: folder.id, name: folder.name })}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              handleFilesSelected(e.dataTransfer.files);
            }}
            style={{
              border: `2px dashed ${dragOver ? 'var(--color-lavender-deep)' : 'var(--border-strong)'}`,
              borderRadius: 'var(--radius-lg)',
              padding: '18px 20px',
              background: dragOver ? 'var(--color-lavender-soft)' : 'var(--bg-surface-alt)',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <img src={images.icons.cloudUpload} alt="" style={{ width: 40, height: 40, objectFit: 'contain' }} />
              <div>
                <div style={{ fontWeight: 800, fontSize: '0.92rem' }}>
                  Drag & drop {subject.name} study files here
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  PDF, DOC/DOCX, PPT/PPTX, TXT, MD, and images (up to 25 MB each)
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <input
                type="text"
                className="input-field"
                style={{ width: 190, padding: '7px 12px', fontSize: '0.82rem' }}
                placeholder="Optional topic/unit"
                value={uploadTopic}
                onChange={(e) => setUploadTopic(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                <FilePlus2 size={14} /> Choose Files
              </button>
            </div>
          </div>

          {/* Bulk action bar */}
          {items.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <button type="button" className="btn btn-ghost btn-sm" onClick={toggleSelectAll}>
                {selectedIds.length === items.length ? <CheckSquare size={15} /> : <Square size={15} />}
                {selectedIds.length === items.length ? 'Clear Selection' : 'Select All'}
              </button>

              {selectedIds.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span className="badge badge-lavender">{selectedIds.length} selected</span>
                  <select
                    className="select-field"
                    style={{ width: 'auto', padding: '6px 10px', fontSize: '0.82rem' }}
                    value={bulkMoveFolderId}
                    onChange={(e) => setBulkMoveFolderId(e.target.value)}
                    aria-label="Target folder for bulk move"
                  >
                    <option value="">Root (Unfiled)</option>
                    {folders.map((f) => (
                      <option key={f.id} value={f.id}>{f.name}</option>
                    ))}
                  </select>
                  <button type="button" className="btn btn-outline btn-sm" onClick={handleBulkMove}>
                    <FolderInput size={14} /> Move
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    style={{ color: '#D64545', borderColor: '#E57373' }}
                    onClick={() => setBulkDeleteConfirm(true)}
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Items List */}
      {loading ? (
        <div className="edu-card" style={{ padding: 28, textAlign: 'center', color: 'var(--text-muted)' }}>
          Loading {subject.name} resources...
        </div>
      ) : items.length === 0 ? (
        <div className="edu-card" style={{ padding: 36, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <img src={images.doodles.openBook} alt="" style={{ width: 64, height: 64, objectFit: 'contain' }} />
          <h3 style={{ fontSize: '1rem', fontWeight: 800 }}>
            No {section === 'GENERATED_NOTE' ? 'generated notes' : 'uploaded materials'} in {subject.name} yet
          </h3>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() =>
              section === 'GENERATED_NOTE' ? setNoteModalOpen(true) : fileInputRef.current?.click()
            }
          >
            {section === 'GENERATED_NOTE' ? 'Generate First Note' : 'Upload Study Materials'}
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(295px, 1fr))', gap: 14 }}>
          {items.map((item) => {
            const isSelected = selectedIds.includes(item.id);
            return (
              <div
                key={item.id}
                className="edu-card"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  borderColor: isSelected ? 'var(--color-lavender-deep)' : undefined,
                  padding: 16,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                  {section === 'UPLOADED_MATERIAL' && (
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelect(item.id)}
                      aria-label={`Select ${item.title}`}
                      style={{ marginTop: 4, width: 16, height: 16, accentColor: 'var(--color-lavender-deep)' }}
                    />
                  )}
                  <img
                    src={getFileIcon(item.file_type)}
                    alt=""
                    className="illustration-contain"
                    style={{ width: 40, height: 44, flexShrink: 0 }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
                      <span className="badge badge-blue">{item.file_type}</span>
                      {item.folder_id && folderNameById[item.folder_id] && (
                        <span className="badge badge-lavender">{folderNameById[item.folder_id]}</span>
                      )}
                    </div>
                    <h4
                      style={{
                        fontSize: '0.93rem',
                        fontWeight: 800,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                      title={item.title}
                    >
                      {item.title}
                    </h4>
                    <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: 2 }}>
                      {item.topic_name ? `${item.topic_name} • ` : ''}
                      {formatBytes(item.file_size)} • {new Date(item.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 'auto', paddingTop: 6, borderTop: '1px solid var(--border-color)' }}>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => openPreview(item)}>
                    <Eye size={13} /> Preview
                  </button>
                  <a
                    className="btn btn-outline btn-sm"
                    href={resourceApi.downloadUrl(item.id)}
                    download
                  >
                    <Download size={13} /> Download
                  </a>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    title="Rename"
                    aria-label={`Rename ${item.title}`}
                    onClick={() => {
                      setRenameTarget({ kind: 'item', id: item.id });
                      setRenameValue(item.title);
                    }}
                  >
                    <Pencil size={13} />
                  </button>
                  {section === 'UPLOADED_MATERIAL' && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      title="Move to folder"
                      aria-label={`Move ${item.title}`}
                      onClick={() => {
                        setMoveTarget(item);
                        setMoveFolderId(item.folder_id ? String(item.folder_id) : 'ROOT');
                      }}
                    >
                      <FolderInput size={13} />
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ color: '#D64545', marginLeft: 'auto' }}
                    title="Delete"
                    aria-label={`Delete ${item.title}`}
                    onClick={() => setDeleteTarget({ kind: 'item', id: item.id, name: item.title })}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Generate Note Modal */}
      <Modal isOpen={noteModalOpen} onClose={() => setNoteModalOpen(false)} title={`Generate ${subject.name} Note`}>
        <form onSubmit={handleGenerateNote} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Note Title</label>
            <input
              type="text"
              className="input-field"
              placeholder={`e.g., ${subject.name} Exam Revision Summary`}
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Topic / Unit</label>
            <input
              type="text"
              className="input-field"
              list={`topics-${subject.slug}`}
              placeholder="Select or type a topic"
              value={noteTopic}
              onChange={(e) => setNoteTopic(e.target.value)}
              required
            />
            <datalist id={`topics-${subject.slug}`}>
              {subjectTopics.map((t) => (
                <option key={t} value={t} />
              ))}
            </datalist>
          </div>
          <div className="form-group">
            <label className="form-label">Focus Instructions (Optional)</label>
            <textarea
              className="textarea-field"
              rows={3}
              placeholder="e.g., Include comparison table, worked SQL/code examples, and 5 exam questions"
              value={noteInstructions}
              onChange={(e) => setNoteInstructions(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={generatingNote}>
            <Sparkles size={15} /> {generatingNote ? 'Generating Notes...' : 'Generate & Save Note'}
          </button>
        </form>
      </Modal>

      {/* New Folder Modal */}
      <Modal isOpen={folderModalOpen} onClose={() => setFolderModalOpen(false)} title={`New Folder in ${subject.name}`}>
        <form onSubmit={handleCreateFolder} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Folder Name</label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g., Unit 3 Slides"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary">Create Folder</button>
        </form>
      </Modal>

      {/* Rename Modal */}
      <Modal isOpen={!!renameTarget} onClose={() => setRenameTarget(null)} title="Rename">
        <form onSubmit={handleRenameSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <input
            type="text"
            className="input-field"
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            required
          />
          <button type="submit" className="btn btn-primary">Save Name</button>
        </form>
      </Modal>

      {/* Move Modal */}
      <Modal isOpen={!!moveTarget} onClose={() => setMoveTarget(null)} title={`Move "${moveTarget?.title || ''}"`}>
        <form onSubmit={handleMoveSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <select className="select-field" value={moveFolderId} onChange={(e) => setMoveFolderId(e.target.value)}>
            <option value="ROOT">Root (Unfiled)</option>
            {folders.map((f) => (
              <option key={f.id} value={f.id}>{f.name}</option>
            ))}
          </select>
          <button type="submit" className="btn btn-primary">Move File</button>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Confirm Delete">
        <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', marginBottom: 16 }}>
          Are you sure you want to delete <strong>{deleteTarget?.name}</strong>?
          {deleteTarget?.kind === 'folder' && ' Files inside this folder will be moved to Unfiled.'}
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setDeleteTarget(null)}>Cancel</button>
          <button type="button" className="btn btn-primary btn-sm" style={{ background: '#C62828' }} onClick={handleDeleteConfirm}>
            Delete
          </button>
        </div>
      </Modal>

      {/* Bulk Delete Confirmation */}
      <Modal isOpen={bulkDeleteConfirm} onClose={() => setBulkDeleteConfirm(false)} title="Confirm Bulk Delete">
        <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', marginBottom: 16 }}>
          Delete <strong>{selectedIds.length}</strong> selected file(s) permanently from {subject.name}?
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setBulkDeleteConfirm(false)}>Cancel</button>
          <button type="button" className="btn btn-primary btn-sm" style={{ background: '#C62828' }} onClick={handleBulkDelete}>
            Delete Selected
          </button>
        </div>
      </Modal>

      {/* Preview Modal */}
      <Modal isOpen={!!previewItem} onClose={() => setPreviewItem(null)} title={previewItem?.title || 'Preview'}>
        {previewItem && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {previewItem.file_type === 'IMAGE' ? (
              <img
                src={resourceApi.previewUrl(previewItem.id)}
                alt={previewItem.title}
                style={{ width: '100%', maxHeight: '62vh', objectFit: 'contain', borderRadius: 12 }}
              />
            ) : previewItem.file_type === 'PDF' ? (
              <iframe
                src={resourceApi.previewUrl(previewItem.id)}
                title={previewItem.title}
                style={{ width: '100%', height: '62vh', border: '1px solid var(--border-color)', borderRadius: 12 }}
              />
            ) : previewItem.file_type === 'MD' || previewItem.file_type === 'TXT' ? (
              previewLoading ? (
                <p style={{ color: 'var(--text-muted)' }}>Loading preview...</p>
              ) : (
                <div style={{ maxHeight: '60vh', overflowY: 'auto', padding: 12, background: 'var(--bg-surface-alt)', borderRadius: 12 }}>
                  <MarkdownMessage content={previewText} />
                </div>
              )
            ) : (
              <div style={{ textAlign: 'center', padding: 24 }}>
                <p style={{ color: 'var(--text-secondary)', marginBottom: 14 }}>
                  Inline preview is not available for {previewItem.file_type} files. Download to view it in its native app.
                </p>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <a className="btn btn-primary btn-sm" href={resourceApi.downloadUrl(previewItem.id)} download>
                <Download size={14} /> Download File
              </a>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
