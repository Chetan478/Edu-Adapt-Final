import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Eraser,
  FolderPlus,
  MessageSquare,
  MoreVertical,
  PanelLeft,
  Pencil,
  Pin,
  Plus,
  Search,
  Send,
  Square,
  Trash2,
} from 'lucide-react';
import Modal from '../components/common/Modal';
import MarkdownMessage from '../components/ai/MarkdownMessage';
import { useAITutor, SUGGESTED_PROMPTS, WELCOME_MESSAGE } from '../context/AITutorContext';
import { images } from '../assets/images';

export default function AITutor() {
  const {
    projects,
    conversations,
    activeConversation,
    messages,
    searchQuery,
    setSearchQuery,
    loadingThread,
    sending,
    streamingContent,
    error,
    setError,
    selectConversation,
    createProject,
    renameProject,
    deleteProject,
    createConversation,
    renameConversation,
    togglePinConversation,
    deleteConversation,
    clearActiveMessages,
    sendMessage,
    stopStreaming,
  } = useAITutor();

  const [draft, setDraft] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [expandedProjects, setExpandedProjects] = useState({});
  const [menuOpenId, setMenuOpenId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const endRef = useRef(null);

  // Modals
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [newChatMode, setNewChatMode] = useState('NORMAL');
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [newProjectInline, setNewProjectInline] = useState('');

  const [createProjOpen, setCreateProjOpen] = useState(false);
  const [projNameInput, setProjNameInput] = useState('');
  const [projSubjectInput, setProjSubjectInput] = useState('');

  const [renameTarget, setRenameTarget] = useState(null);
  const [renameValue, setRenameValue] = useState('');

  const [deleteConvTarget, setDeleteConvTarget] = useState(null);
  const [deleteProjTarget, setDeleteProjTarget] = useState(null);
  const [deleteProjMode, setDeleteProjMode] = useState('move');

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingContent]);

  useEffect(() => {
    const closeMenu = () => setMenuOpenId(null);
    document.addEventListener('click', closeMenu);
    return () => document.removeEventListener('click', closeMenu);
  }, []);

  const normalChats = useMemo(
    () => conversations.filter((c) => c.category !== 'PROJECT'),
    [conversations]
  );

  const projectChatsByProject = useMemo(() => {
    const map = {};
    for (const c of conversations) {
      if (c.category === 'PROJECT' && c.project_id != null) {
        if (!map[c.project_id]) map[c.project_id] = [];
        map[c.project_id].push(c);
      }
    }
    return map;
  }, [conversations]);

  const activeProjectName = useMemo(() => {
    if (activeConversation?.category !== 'PROJECT' || !activeConversation?.project_id) return null;
    return projects.find((p) => p.id === activeConversation.project_id)?.name || 'Project';
  }, [activeConversation, projects]);

  const handleSend = async (overrideText) => {
    const text = (overrideText ?? draft).trim();
    if (!text || sending) return;
    setDraft('');
    await sendMessage(text);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleCopyMessage = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleNewChatSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (newChatMode === 'NORMAL') {
        await createConversation({ category: 'NORMAL' });
      } else {
        let targetProjId = selectedProjectId ? Number(selectedProjectId) : null;
        let subjectSlug = null;
        if (newProjectInline.trim()) {
          const createdProj = await createProject({ name: newProjectInline.trim() });
          targetProjId = createdProj.id;
        } else if (targetProjId) {
          subjectSlug = projects.find((p) => p.id === targetProjId)?.subject_slug || null;
        }
        if (!targetProjId) {
          setError('Select an existing project or enter a new project name.');
          return;
        }
        await createConversation({ category: 'PROJECT', projectId: targetProjId, subjectSlug });
        setExpandedProjects((prev) => ({ ...prev, [targetProjId]: true }));
      }
      setNewChatOpen(false);
      setNewProjectInline('');
    } catch (err) {
      setError(err.message || 'Unable to start chat.');
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!projNameInput.trim()) return;
    try {
      const created = await createProject({
        name: projNameInput.trim(),
        subjectSlug: projSubjectInput || null,
      });
      setExpandedProjects((prev) => ({ ...prev, [created.id]: true }));
      setProjNameInput('');
      setProjSubjectInput('');
      setCreateProjOpen(false);
    } catch (err) {
      setError(err.message || 'Could not create project.');
    }
  };

  const handleRenameSubmit = async (e) => {
    e.preventDefault();
    if (!renameTarget || !renameValue.trim()) return;
    try {
      if (renameTarget.kind === 'project') {
        await renameProject(renameTarget.id, renameValue.trim());
      } else {
        await renameConversation(renameTarget.id, renameValue.trim());
      }
      setRenameTarget(null);
      setRenameValue('');
    } catch (err) {
      setError(err.message || 'Rename failed.');
    }
  };

  const renderChatRow = (conv) => {
    const active = activeConversation?.id === conv.id;
    const menuKey = `conv-${conv.id}`;
    return (
      <div
        key={conv.id}
        className={`tutor-chat-item ${active ? 'active' : ''}`}
        onClick={() => selectConversation(conv.id)}
      >
        <MessageSquare size={14} style={{ flexShrink: 0, opacity: 0.7 }} />
        <span className="tutor-chat-title" title={conv.title}>
          {conv.title}
        </span>
        {conv.is_pinned && <Pin size={12} className="tutor-pin-badge" title="Pinned" />}
        <div className="tutor-menu-wrap" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className="tutor-dots-btn"
            aria-label={`Actions for ${conv.title}`}
            onClick={() => setMenuOpenId((prev) => (prev === menuKey ? null : menuKey))}
          >
            <MoreVertical size={14} />
          </button>
          {menuOpenId === menuKey && (
            <div className="tutor-action-menu">
              <button
                type="button"
                onClick={() => {
                  setMenuOpenId(null);
                  togglePinConversation(conv);
                }}
              >
                <Pin size={13} /> {conv.is_pinned ? 'Unpin' : 'Pin'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpenId(null);
                  setRenameTarget({ kind: 'conv', id: conv.id });
                  setRenameValue(conv.title);
                }}
              >
                <Pencil size={13} /> Rename
              </button>
              <button
                type="button"
                className="danger"
                onClick={() => {
                  setMenuOpenId(null);
                  setDeleteConvTarget(conv);
                }}
              >
                <Trash2 size={13} /> Delete
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className={`tutor-workspace ${sidebarOpen ? '' : 'sidebar-hidden'}`}>
      {/* ChatGPT-style Left Conversation Sidebar */}
      <aside className="edu-card tutor-sidebar" aria-label="AI Tutor Conversations">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            style={{ flex: 1 }}
            onClick={() => {
              setNewChatMode('NORMAL');
              setSelectedProjectId(projects[0]?.id ? String(projects[0].id) : '');
              setNewChatOpen(true);
            }}
          >
            <Plus size={15} /> New Chat
          </button>
          <button
            type="button"
            className="icon-btn"
            style={{ width: 34, height: 34 }}
            title="New Project"
            aria-label="New Project"
            onClick={() => setCreateProjOpen(true)}
          >
            <FolderPlus size={15} />
          </button>
        </div>

        <div style={{ position: 'relative' }}>
          <Search size={14} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="search"
            className="input-field"
            style={{ paddingLeft: 32, paddingTop: 7, paddingBottom: 7, fontSize: '0.82rem' }}
            placeholder="Search chats..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search conversations"
          />
        </div>

        <div className="tutor-sidebar-scroll">
          {/* NORMAL CHATS */}
          <div className="tutor-section">
            <div className="tutor-section-label">Normal Chats</div>
            {normalChats.length === 0 ? (
              <div className="tutor-empty-hint">No normal chats yet.</div>
            ) : (
              normalChats.map(renderChatRow)
            )}
          </div>

          {/* PROJECT CHATS */}
          <div className="tutor-section">
            <div className="tutor-section-label">
              <span>Project Chats</span>
              <button
                type="button"
                className="tutor-inline-add"
                onClick={() => setCreateProjOpen(true)}
                title="Create project"
                aria-label="Create project"
              >
                <Plus size={13} />
              </button>
            </div>

            {projects.length === 0 ? (
              <div className="tutor-empty-hint">Create a project to organize subject chats.</div>
            ) : (
              projects.map((proj) => {
                const isExpanded = expandedProjects[proj.id] ?? true;
                const projConvs = projectChatsByProject[proj.id] || [];
                const menuKey = `proj-${proj.id}`;
                return (
                  <div key={proj.id} className="tutor-project-group">
                    <div
                      className="tutor-project-header"
                      onClick={() => setExpandedProjects((p) => ({ ...p, [proj.id]: !isExpanded }))}
                    >
                      {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                      <span className="tutor-chat-title">{proj.name}</span>
                      <div className="tutor-menu-wrap" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          className="tutor-dots-btn"
                          aria-label={`Actions for project ${proj.name}`}
                          onClick={() => setMenuOpenId((prev) => (prev === menuKey ? null : menuKey))}
                        >
                          <MoreVertical size={14} />
                        </button>
                        {menuOpenId === menuKey && (
                          <div className="tutor-action-menu">
                            <button
                              type="button"
                              onClick={async () => {
                                setMenuOpenId(null);
                                await createConversation({
                                  category: 'PROJECT',
                                  projectId: proj.id,
                                  subjectSlug: proj.subject_slug,
                                });
                                setExpandedProjects((prev) => ({ ...prev, [proj.id]: true }));
                              }}
                            >
                              <Plus size={13} /> New Chat
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setMenuOpenId(null);
                                setRenameTarget({ kind: 'project', id: proj.id });
                                setRenameValue(proj.name);
                              }}
                            >
                              <Pencil size={13} /> Rename Project
                            </button>
                            <button
                              type="button"
                              className="danger"
                              onClick={() => {
                                setMenuOpenId(null);
                                setDeleteProjMode('move');
                                setDeleteProjTarget(proj);
                              }}
                            >
                              <Trash2 size={13} /> Delete Project
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="tutor-project-chats">
                        {projConvs.length === 0 ? (
                          <button
                            type="button"
                            className="tutor-add-chat-link"
                            onClick={() =>
                              createConversation({
                                category: 'PROJECT',
                                projectId: proj.id,
                                subjectSlug: proj.subject_slug,
                              })
                            }
                          >
                            + Start chat in {proj.name}
                          </button>
                        ) : (
                          projConvs.map(renderChatRow)
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </aside>

      {/* Main Chat Workspace */}
      <section className="edu-card tutor-main">
        <div className="tutor-main-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <button
              type="button"
              className="icon-btn"
              style={{ width: 34, height: 34 }}
              onClick={() => setSidebarOpen((o) => !o)}
              aria-label="Toggle conversation sidebar"
              title="Toggle history"
            >
              <PanelLeft size={16} />
            </button>
            <img src={images.robots.reading} alt="" style={{ width: 36, height: 36, objectFit: 'contain', flexShrink: 0 }} />
            <div style={{ minWidth: 0 }}>
              <h1 style={{ fontSize: '1.08rem', fontWeight: 900, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {activeConversation?.title || 'AI Tutor'}
              </h1>
              <span className="badge badge-lavender" style={{ marginTop: 2 }}>
                {activeProjectName ? `Project: ${activeProjectName}` : 'Normal Chat'}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={clearActiveMessages}
              disabled={!messages.length && !streamingContent}
              title="Clear Chat"
            >
              <Eraser size={14} /> Clear Chat
            </button>
          </div>
        </div>

        <div className="tutor-messages-area">
          {loadingThread ? (
            <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)' }}>
              Loading conversation...
            </div>
          ) : messages.length === 0 && !streamingContent ? (
            <div className="tutor-welcome-screen">
              <img src={images.robots.waving} alt="EduAdapt AI Tutor" style={{ width: 108, height: 108, objectFit: 'contain' }} />
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, textAlign: 'center', maxWidth: 460 }}>
                {WELCOME_MESSAGE}
              </h2>
              <div className="tutor-prompts-grid">
                {SUGGESTED_PROMPTS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    className="edu-card edu-card--interactive tutor-prompt-card"
                    onClick={() => handleSend(p)}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`tutor-msg-row ${m.role === 'user' ? 'is-user' : 'is-ai'}`}
                >
                  {m.role === 'assistant' && (
                    <img src={images.robots.waving} alt="" className="tutor-msg-avatar" />
                  )}
                  <div className={`tutor-msg ${m.role === 'user' ? 'tutor-msg--user' : 'tutor-msg--ai'}`}>
                    {m.role === 'user' ? (
                      <div style={{ whiteSpace: 'pre-wrap' }}>{m.content}</div>
                    ) : (
                      <>
                        <MarkdownMessage content={m.content} />
                        <div className="tutor-msg-actions">
                          <button
                            type="button"
                            className="tutor-copy-resp-btn"
                            onClick={() => handleCopyMessage(m.id, m.content)}
                          >
                            {copiedId === m.id ? <Check size={12} /> : <Copy size={12} />}
                            {copiedId === m.id ? 'Copied' : 'Copy'}
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              ))}

              {streamingContent && (
                <div className="tutor-msg-row is-ai">
                  <img src={images.robots.thinking} alt="" className="tutor-msg-avatar" />
                  <div className="tutor-msg tutor-msg--ai">
                    <MarkdownMessage content={streamingContent} />
                  </div>
                </div>
              )}

              {sending && !streamingContent && (
                <div className="tutor-msg-row is-ai">
                  <img src={images.robots.thinking} alt="" className="tutor-msg-avatar" />
                  <div className="tutor-msg tutor-msg--ai tutor-typing">
                    <span /><span /><span />
                  </div>
                </div>
              )}
            </>
          )}

          {error && (
            <div role="alert" className="tutor-error-banner">
              {error}
            </div>
          )}
          <div ref={endRef} />
        </div>

        <form
          className="tutor-composer"
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
        >
          <textarea
            className="textarea-field tutor-textarea"
            rows={1}
            placeholder="Message AI Tutor... (Enter to send, Shift+Enter for new line)"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          {sending ? (
            <button type="button" className="btn btn-outline" onClick={stopStreaming}>
              <Square size={15} /> Stop
            </button>
          ) : (
            <button type="submit" className="btn btn-primary" disabled={!draft.trim()}>
              <Send size={15} /> Send
            </button>
          )}
        </form>
      </section>

      {/* New Chat Modal: Normal vs Project */}
      <Modal isOpen={newChatOpen} onClose={() => setNewChatOpen(false)} title="Start New Chat">
        <form onSubmit={handleNewChatSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <button
              type="button"
              className={`edu-card ${newChatMode === 'NORMAL' ? 'edu-card--lavender' : ''}`}
              style={{ cursor: 'pointer', textAlign: 'left', border: newChatMode === 'NORMAL' ? '2px solid var(--color-lavender-deep)' : undefined }}
              onClick={() => setNewChatMode('NORMAL')}
            >
              <strong>Normal Chat</strong>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
                General conversation without project context
              </p>
            </button>
            <button
              type="button"
              className={`edu-card ${newChatMode === 'PROJECT' ? 'edu-card--lavender' : ''}`}
              style={{ cursor: 'pointer', textAlign: 'left', border: newChatMode === 'PROJECT' ? '2px solid var(--color-lavender-deep)' : undefined }}
              onClick={() => setNewChatMode('PROJECT')}
            >
              <strong>Project Chat</strong>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
                Scoped to a specific subject or project
              </p>
            </button>
          </div>

          {newChatMode === 'PROJECT' && (
            <>
              {projects.length > 0 && (
                <div className="form-group">
                  <label className="form-label">Select Existing Project</label>
                  <select
                    className="select-field"
                    value={selectedProjectId}
                    onChange={(e) => setSelectedProjectId(e.target.value)}
                    disabled={Boolean(newProjectInline.trim())}
                  >
                    <option value="">Choose a project...</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
              )}
              <div className="form-group">
                <label className="form-label">Or Create a New Project</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g., DBMS, Java, EduAdapt AI"
                  value={newProjectInline}
                  onChange={(e) => setNewProjectInline(e.target.value)}
                />
              </div>
            </>
          )}

          <button type="submit" className="btn btn-primary">Create Chat</button>
        </form>
      </Modal>

      {/* Create Project Modal */}
      <Modal isOpen={createProjOpen} onClose={() => setCreateProjOpen(false)} title="Create Project">
        <form onSubmit={handleCreateProject} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Project Name</label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g., DBMS, Java, Software Engineering"
              value={projNameInput}
              onChange={(e) => setProjNameInput(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Link to Subject Context (Optional)</label>
            <select
              className="select-field"
              value={projSubjectInput}
              onChange={(e) => setProjSubjectInput(e.target.value)}
            >
              <option value="">General Project</option>
              <option value="java">Java</option>
              <option value="dbms">DBMS</option>
              <option value="computer-networks">Computer Networks</option>
              <option value="software-engineering">Software Engineering</option>
              <option value="python">Python</option>
              <option value="aws">AWS</option>
              <option value="git">Git</option>
            </select>
          </div>
          <button type="submit" className="btn btn-primary">Create Project</button>
        </form>
      </Modal>

      {/* Rename Modal */}
      <Modal isOpen={!!renameTarget} onClose={() => setRenameTarget(null)} title={`Rename ${renameTarget?.kind === 'project' ? 'Project' : 'Conversation'}`}>
        <form onSubmit={handleRenameSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <input
            type="text"
            className="input-field"
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            required
          />
          <button type="submit" className="btn btn-primary">Save</button>
        </form>
      </Modal>

      {/* Delete Conversation Confirm */}
      <Modal isOpen={!!deleteConvTarget} onClose={() => setDeleteConvTarget(null)} title="Delete Conversation">
        <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', marginBottom: 16 }}>
          Permanently delete <strong>{deleteConvTarget?.title}</strong> and its messages?
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setDeleteConvTarget(null)}>Cancel</button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            style={{ background: '#C62828' }}
            onClick={async () => {
              await deleteConversation(deleteConvTarget.id);
              setDeleteConvTarget(null);
            }}
          >
            Delete
          </button>
        </div>
      </Modal>

      {/* Delete Project Confirm (Move or Delete conversations) */}
      <Modal isOpen={!!deleteProjTarget} onClose={() => setDeleteProjTarget(null)} title={`Delete Project "${deleteProjTarget?.name || ''}"`}>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: 12 }}>
          What should happen to the conversations inside this project?
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
          <label className="edu-card" style={{ padding: 12, display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
            <input
              type="radio"
              name="projDeleteMode"
              checked={deleteProjMode === 'move'}
              onChange={() => setDeleteProjMode('move')}
            />
            <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>Move conversations to Normal Chats</span>
          </label>
          <label className="edu-card" style={{ padding: 12, display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
            <input
              type="radio"
              name="projDeleteMode"
              checked={deleteProjMode === 'delete'}
              onChange={() => setDeleteProjMode('delete')}
            />
            <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>Delete conversations as well</span>
          </label>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setDeleteProjTarget(null)}>Cancel</button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            style={{ background: '#C62828' }}
            onClick={async () => {
              await deleteProject(deleteProjTarget.id, deleteProjMode);
              setDeleteProjTarget(null);
            }}
          >
            Delete Project
          </button>
        </div>
      </Modal>
    </div>
  );
}
