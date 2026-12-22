async function request(path, method = 'GET', body) {
  const response = await fetch(`/api/quizzes${path}`, {
    method,
    credentials: 'same-origin',
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(typeof data?.detail === 'string' ? data.detail : 'Quiz request failed');
  }
  return data;
}

export const quizApi = {
  listAttempts: (subjectSlug) => request(`/${encodeURIComponent(subjectSlug)}/attempts`),
  recordAttempt: (subjectSlug, payload) =>
    request(`/${encodeURIComponent(subjectSlug)}/attempts`, 'POST', payload),
};
