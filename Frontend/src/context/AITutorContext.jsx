import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { aiTutorApi } from '../services/aiTutorService';
import { useAuth } from '../hooks/useAuth';

export const AITutorContext = createContext(null);

export const WELCOME_MESSAGE = "Hi! I'm your EduAdapt AI Tutor. What would you like to learn today?";

export const SUGGESTED_PROMPTS = [
  'Explain a difficult concept',
  'Help me prepare for exams',
  'Explain this code',
  'Generate practice questions',
];

export function AITutorProvider({ children }) {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingList, setLoadingList] = useState(false);
  const [loadingThread, setLoadingThread] = useState(false);
  const [sending, setSending] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  const [error, setError] = useState('');
  const [floatingOpen, setFloatingOpen] = useState(false);
  const [floatingMinimized, setFloatingMinimized] = useState(false);

  const abortRef = useRef(null);
  const loadedUserIdRef = useRef(null);

  const refreshSidebar = useCallback(async (qOverride = undefined) => {
    const q = qOverride !== undefined ? qOverride : searchQuery;
    setLoadingList(true);
    try {
      const [projRows, convRows] = await Promise.all([
        aiTutorApi.listProjects(),
        aiTutorApi.listConversations({ q }),
      ]);
      setProjects(Array.isArray(projRows) ? projRows : []);
      setConversations(Array.isArray(convRows) ? convRows : []);
    } catch (err) {
      setError(err.message || 'Could not load conversations.');
    } finally {
      setLoadingList(false);
    }
  }, [searchQuery]);

  const selectConversation = useCallback(async (conversationId) => {
    if (!conversationId) {
      setActiveConversation(null);
      setMessages([]);
      return;
    }
    setLoadingThread(true);
    setError('');
    try {
      const detail = await aiTutorApi.getConversation(conversationId);
      setActiveConversation(detail);
      setMessages(detail.messages || []);
    } catch (err) {
      setError(err.message || 'Unable to load conversation.');
    } finally {
      setLoadingThread(false);
    }
  }, []);

  // Load initial data when authenticated user changes
  useEffect(() => {
    if (!user?.isAuthenticated) {
      setProjects([]);
      setConversations([]);
      setActiveConversation(null);
      setMessages([]);
      setError('');
      setFloatingOpen(false);
      loadedUserIdRef.current = null;
      return;
    }
    if (loadedUserIdRef.current === user.id) return;
    loadedUserIdRef.current = user.id;

    (async () => {
      try {
        const [projRows, convRows] = await Promise.all([
          aiTutorApi.listProjects(),
          aiTutorApi.listConversations(),
        ]);
        setProjects(Array.isArray(projRows) ? projRows : []);
        setConversations(Array.isArray(convRows) ? convRows : []);
        if (Array.isArray(convRows) && convRows.length > 0) {
          const detail = await aiTutorApi.getConversation(convRows[0].id);
          setActiveConversation(detail);
          setMessages(detail.messages || []);
        } else {
          setActiveConversation(null);
          setMessages([]);
        }
      } catch {
        // Defer error until user interacts
      }
    })();
  }, [user?.isAuthenticated, user?.id]);

  // Debounced search refresh
  useEffect(() => {
    if (!user?.isAuthenticated || loadedUserIdRef.current !== user.id) return;
    const timer = setTimeout(() => {
      aiTutorApi
        .listConversations({ q: searchQuery })
        .then((rows) => setConversations(Array.isArray(rows) ? rows : []))
        .catch(() => {});
    }, 220);
    return () => clearTimeout(timer);
  }, [searchQuery, user?.isAuthenticated, user?.id]);

  const createProject = useCallback(async ({ name, subjectSlug = null, description = null }) => {
    const project = await aiTutorApi.createProject({
      name,
      subject_slug: subjectSlug,
      description,
    });
    await refreshSidebar();
    return project;
  }, [refreshSidebar]);

  const renameProject = useCallback(async (projectId, name) => {
    const updated = await aiTutorApi.updateProject(projectId, { name });
    await refreshSidebar();
    return updated;
  }, [refreshSidebar]);

  const deleteProject = useCallback(async (projectId, mode = 'move') => {
    await aiTutorApi.deleteProject(projectId, mode);
    if (activeConversation?.project_id === projectId) {
      if (mode === 'delete') {
        setActiveConversation(null);
        setMessages([]);
      } else {
        setActiveConversation((prev) =>
          prev ? { ...prev, category: 'NORMAL', project_id: null, subject_slug: null } : null
        );
      }
    }
    await refreshSidebar();
  }, [activeConversation?.project_id, refreshSidebar]);

  const createConversation = useCallback(
    async ({ category = 'NORMAL', projectId = null, title = null, subjectSlug = null } = {}) => {
      setError('');
      const created = await aiTutorApi.createConversation({
        category,
        project_id: category === 'PROJECT' ? projectId : null,
        title,
        subject_slug: category === 'PROJECT' ? subjectSlug : null,
      });
      setActiveConversation(created);
      setMessages(created.messages || []);
      await refreshSidebar();
      return created;
    },
    [refreshSidebar]
  );

  const openSubjectChat = useCallback(
    async (subjectSlug, subjectName, topicName = '') => {
      setError('');
      let project = projects.find(
        (p) => (p.subject_slug || '').toLowerCase() === subjectSlug.toLowerCase()
      );
      if (!project) {
        project = await aiTutorApi.createProject({
          name: subjectName,
          subject_slug: subjectSlug,
          description: `Study chats for ${subjectName}`,
        });
      }
      const existing = conversations.find(
        (c) => c.category === 'PROJECT' && c.project_id === project.id
      );
      if (existing && !topicName) {
        await selectConversation(existing.id);
        await refreshSidebar();
        return existing;
      }
      return createConversation({
        category: 'PROJECT',
        projectId: project.id,
        subjectSlug,
        title: topicName ? `${subjectName}: ${topicName}` : `${subjectName} Study Chat`,
      });
    },
    [projects, conversations, selectConversation, createConversation, refreshSidebar]
  );

  const renameConversation = useCallback(async (conversationId, title) => {
    const updated = await aiTutorApi.updateConversation(conversationId, { title });
    setActiveConversation((prev) => (prev?.id === conversationId ? { ...prev, ...updated } : prev));
    await refreshSidebar();
    return updated;
  }, [refreshSidebar]);

  const togglePinConversation = useCallback(async (conversation) => {
    const updated = await aiTutorApi.updateConversation(conversation.id, {
      is_pinned: !conversation.is_pinned,
    });
    setActiveConversation((prev) => (prev?.id === conversation.id ? { ...prev, ...updated } : prev));
    await refreshSidebar();
    return updated;
  }, [refreshSidebar]);

  const deleteConversation = useCallback(async (conversationId) => {
    await aiTutorApi.deleteConversation(conversationId);
    if (activeConversation?.id === conversationId) {
      setActiveConversation(null);
      setMessages([]);
    }
    await refreshSidebar();
  }, [activeConversation?.id, refreshSidebar]);

  const clearActiveMessages = useCallback(async () => {
    if (!activeConversation?.id) {
      setMessages([]);
      return;
    }
    await aiTutorApi.clearMessages(activeConversation.id);
    setMessages([]);
    setStreamingContent('');
    await refreshSidebar();
  }, [activeConversation?.id, refreshSidebar]);

  const stopStreaming = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setSending(false);
    setStreamingContent('');
  }, []);

  const sendMessage = useCallback(
    async (rawText, { category, projectId, subjectSlug, topicName } = {}) => {
      const text = (rawText || '').trim();
      if (!text || sending) return;

      setError('');
      setSending(true);
      setStreamingContent('');

      const tempUserMsg = {
        id: `tmp-${Date.now()}`,
        role: 'user',
        content: text,
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, tempUserMsg]);

      const controller = new AbortController();
      abortRef.current = controller;

      const payload = {
        conversation_id: activeConversation?.id ?? null,
        message: text,
        category: activeConversation?.category || category || 'NORMAL',
        project_id: activeConversation?.project_id ?? projectId ?? null,
        subject_slug: activeConversation?.subject_slug ?? subjectSlug ?? null,
        topic_name: topicName ?? null,
      };

      let streamFailed = false;
      let resolvedConvId = activeConversation?.id ?? null;

      try {
        await aiTutorApi.streamChat(payload, {
          signal: controller.signal,
          onMeta: (evt) => {
            resolvedConvId = evt.conversation_id;
            setActiveConversation((prev) => ({
              ...(prev || {}),
              id: evt.conversation_id,
              title: evt.title,
              category: evt.category,
              project_id: evt.project_id,
              subject_slug: evt.subject_slug,
            }));
            if (evt.user_message) {
              setMessages((prev) =>
                prev.map((m) => (m.id === tempUserMsg.id ? evt.user_message : m))
              );
            }
          },
          onChunk: (chunk) => {
            setStreamingContent((prev) => prev + chunk);
          },
          onDone: (evt) => {
            setStreamingContent('');
            if (evt.assistant_message) {
              setMessages((prev) => [...prev, evt.assistant_message]);
            }
            if (evt.title && resolvedConvId) {
              setActiveConversation((prev) =>
                prev && prev.id === resolvedConvId ? { ...prev, title: evt.title } : prev
              );
            }
          },
          onError: (err) => {
            streamFailed = true;
            setStreamingContent('');
            setError(err.message || 'The AI Tutor response was interrupted.');
          },
        });
      } catch (err) {
        if (err.name === 'AbortError') {
          return;
        }
        streamFailed = true;
        setStreamingContent('');
        setError(err.message || 'Network error. Please try again.');
      } finally {
        abortRef.current = null;
        setSending(false);
        if (!streamFailed) {
          refreshSidebar();
        }
      }
    },
    [activeConversation, sending, refreshSidebar]
  );

  const startFreshNormalChat = useCallback(() => {
    setActiveConversation(null);
    setMessages([]);
    setStreamingContent('');
    setError('');
  }, []);

  return (
    <AITutorContext.Provider
      value={{
        projects,
        conversations,
        activeConversation,
        messages,
        searchQuery,
        setSearchQuery,
        loadingList,
        loadingThread,
        sending,
        streamingContent,
        error,
        setError,
        floatingOpen,
        setFloatingOpen,
        floatingMinimized,
        setFloatingMinimized,
        refreshSidebar,
        selectConversation,
        createProject,
        renameProject,
        deleteProject,
        createConversation,
        openSubjectChat,
        renameConversation,
        togglePinConversation,
        deleteConversation,
        clearActiveMessages,
        sendMessage,
        stopStreaming,
        startFreshNormalChat,
      }}
    >
      {children}
    </AITutorContext.Provider>
  );
}

export function useAITutor() {
  const ctx = useContext(AITutorContext);
  if (!ctx) throw new Error('useAITutor must be used inside AITutorProvider');
  return ctx;
}
