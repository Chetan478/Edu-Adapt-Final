async function apiRequest(path, method = 'GET', body) {
  const response = await fetch(`/api/ai-tutor${path}`, {
    method,
    credentials: 'same-origin',
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = data?.detail;
    const error = new Error(
      typeof detail === 'string'
        ? detail
        : Array.isArray(detail)
          ? detail.map((item) => item.msg).join(', ')
          : 'Unable to reach AI Tutor. Please try again.'
    );
    error.status = response.status;
    throw error;
  }
  return data;
}

export const aiTutorApi = {
  listProjects: () => apiRequest('/projects'),
  createProject: (payload) => apiRequest('/projects', 'POST', payload),
  updateProject: (projectId, payload) => apiRequest(`/projects/${projectId}`, 'PATCH', payload),
  deleteProject: (projectId, mode = 'move') =>
    apiRequest(`/projects/${projectId}?mode=${encodeURIComponent(mode)}`, 'DELETE'),

  listConversations: ({ q = '', category = '', projectId = null } = {}) => {
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (category) params.set('category', category);
    if (projectId != null) params.set('project_id', String(projectId));
    const qs = params.toString();
    return apiRequest(`/conversations${qs ? `?${qs}` : ''}`);
  },
  createConversation: (payload) => apiRequest('/conversations', 'POST', payload),
  getConversation: (conversationId) => apiRequest(`/conversations/${conversationId}`),
  updateConversation: (conversationId, payload) =>
    apiRequest(`/conversations/${conversationId}`, 'PATCH', payload),
  deleteConversation: (conversationId) =>
    apiRequest(`/conversations/${conversationId}`, 'DELETE'),
  clearMessages: (conversationId) =>
    apiRequest(`/conversations/${conversationId}/messages`, 'DELETE'),

  sendChat: (payload) => apiRequest('/chat', 'POST', payload),

  streamChat: async (payload, { onMeta, onChunk, onDone, onError, signal } = {}) => {
    const response = await fetch('/api/ai-tutor/chat/stream', {
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
      },
      body: JSON.stringify(payload),
      signal,
    });

    if (!response.ok) {
      const data = await response.json().catch(() => null);
      const message =
        typeof data?.detail === 'string'
          ? data.detail
          : response.status === 429
            ? 'You are sending messages too quickly. Please pause a moment and try again.'
            : 'AI Tutor could not respond right now. Please try again.';
      const err = new Error(message);
      err.status = response.status;
      throw err;
    }

    if (!response.body) {
      throw new Error('Streaming is not supported in this browser.');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const parts = buffer.split('\n\n');
      buffer = parts.pop() || '';

      for (const block of parts) {
        const lines = block.split('\n');
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const jsonText = line.slice(6).trim();
          if (!jsonText) continue;
          let evt;
          try {
            evt = JSON.parse(jsonText);
          } catch {
            continue;
          }
          if (evt.type === 'meta' && onMeta) onMeta(evt);
          else if (evt.type === 'chunk' && onChunk) onChunk(evt.content);
          else if (evt.type === 'done' && onDone) onDone(evt);
          else if (evt.type === 'error' && onError) onError(new Error(evt.message || 'Streaming error.'));
        }
      }
    }
  },
};
