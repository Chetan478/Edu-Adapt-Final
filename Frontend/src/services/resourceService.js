async function request(path, method = 'GET', body) {
  const response = await fetch(`/api/resources${path}`, {
    method,
    credentials: 'same-origin',
    cache: 'no-store',
    headers: body instanceof FormData ? undefined : { 'Content-Type': 'application/json' },
    body:
      body === undefined
        ? undefined
        : body instanceof FormData
          ? body
          : JSON.stringify(body),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = data?.detail;
    const error = new Error(
      typeof detail === 'string'
        ? detail
        : Array.isArray(detail)
          ? detail.map((item) => item.msg).join(', ')
          : 'Resource request failed'
    );
    error.status = response.status;
    throw error;
  }
  return data;
}

export const resourceApi = {
  list: (subjectSlug, { type = '', q = '', fileType = '', topic = '', folderId = null } = {}) => {
    const params = new URLSearchParams();
    if (type) params.set('type', type);
    if (q.trim()) params.set('q', q.trim());
    if (fileType && fileType !== 'ALL') params.set('file_type', fileType);
    if (topic && topic !== 'ALL') params.set('topic', topic);
    if (folderId !== null && folderId !== undefined && folderId !== 'ALL') {
      params.set('folder_id', String(folderId));
    }
    const qs = params.toString();
    return request(`/${encodeURIComponent(subjectSlug)}${qs ? `?${qs}` : ''}`);
  },

  uploadFiles: (subjectSlug, files, { topicName = '', folderId = null } = {}) => {
    const form = new FormData();
    for (const file of files) {
      form.append('files', file);
    }
    if (topicName.trim()) form.append('topic_name', topicName.trim());
    if (folderId != null && folderId !== '' && folderId !== 'ALL') {
      form.append('folder_id', String(folderId));
    }
    return request(`/${encodeURIComponent(subjectSlug)}/upload`, 'POST', form);
  },

  createGeneratedNote: (subjectSlug, payload) =>
    request(`/${encodeURIComponent(subjectSlug)}/notes`, 'POST', payload),

  updateItem: (resourceId, payload) =>
    request(`/item/${resourceId}`, 'PATCH', payload),

  deleteItem: (resourceId) =>
    request(`/item/${resourceId}`, 'DELETE'),

  bulkAction: (subjectSlug, payload) =>
    request(`/${encodeURIComponent(subjectSlug)}/bulk`, 'POST', payload),

  listFolders: (subjectSlug) =>
    request(`/${encodeURIComponent(subjectSlug)}/folders`),

  createFolder: (subjectSlug, name) =>
    request(`/${encodeURIComponent(subjectSlug)}/folders`, 'POST', { name }),

  renameFolder: (folderId, name) =>
    request(`/folders/${folderId}`, 'PATCH', { name }),

  deleteFolder: (folderId) =>
    request(`/folders/${folderId}`, 'DELETE'),

  previewUrl: (resourceId) => `/api/resources/item/${resourceId}/preview`,
  downloadUrl: (resourceId) => `/api/resources/item/${resourceId}/download`,

  fetchPreviewText: async (resourceId) => {
    const response = await fetch(`/api/resources/item/${resourceId}/preview`, {
      credentials: 'same-origin',
      cache: 'no-store',
    });
    if (!response.ok) throw new Error('Unable to load preview.');
    return response.text();
  },
};
