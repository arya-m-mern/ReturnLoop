const API_URL = 'http://localhost:5000';

export const apiFetch = (endpoint, options = {}) => {
  const token = localStorage.getItem('returnLoopToken');

  const headers = {
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });
};
