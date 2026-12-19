async function request(path, method = 'GET', body) {
  const response = await fetch(`/api/auth${path}`, {
    method,
    credentials: 'same-origin',
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
    },
    body: body === undefined
      ? undefined
      : JSON.stringify(body),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const detail = data?.detail;

    const error = new Error(
      typeof detail === 'string'
        ? detail
        : Array.isArray(detail)
          ? detail.map(item => item.msg).join(', ')
          : 'Request failed'
    );

    error.status = response.status;
    throw error;
  }

  return data;
}

export const authApi = {
  requestOTP: (email) =>
    request('/request-otp', 'POST', { email }),

  register: (data) =>
    request('/register', 'POST', data),

  login: (data) =>
    request('/login', 'POST', data),

  me: () =>
    request('/me'),

  logout: () =>
    request('/logout', 'POST'),

  requestPasswordReset: (email) =>
    request('/request-password-reset', 'POST', { email }),

  resetPassword: (data) =>
    request('/reset-password', 'POST', data),
};  