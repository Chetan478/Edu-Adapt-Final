async function request(method, body, expectedUserId) {
  const response = await fetch('/api/profile/me', {
    method,
    credentials: 'same-origin',
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      ...(expectedUserId != null
        ? { 'X-Expected-User-Id': String(expectedUserId) }
        : {}),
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
          ? detail.map((item) => item.msg).join(' ')
          : 'Profile request failed'
    );
    error.status = response.status;
    throw error;
  }

  return data;
}

export const profileApi = {
  me: (expectedUserId) => request('GET', undefined, expectedUserId),
  update: (data, expectedUserId) => request('PATCH', data, expectedUserId),
};
