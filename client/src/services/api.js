const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3333/api/v1';

function getStoredToken() {
  if (typeof window === 'undefined') {
    return null;
  }

  return localStorage.getItem('metaLeitura:token');
}

async function request(path, options = {}) {
  const token = getStoredToken();

  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers ?? {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return null;
  }

  let payload = null;

  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message = payload?.message ?? 'Requisição falhou.';
    const err = new Error(message);
    err.status = response.status;
    throw err;
  }

  return payload;
}

export const api = {
  register: (data) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  login: (data) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getProfile: () => request('/auth/me'),
  listUsers: () => request('/users'),
  createBook: (data) =>
    request('/books', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  listBooks: () => request('/books'),
  updateBookProgress: (bookId, page) =>
    request(`/books/${bookId}/progress`, {
      method: 'PATCH',
      body: JSON.stringify({ page }),
    }),
  createGoal: (data) =>
    request('/goals', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  listGoals: () => request('/goals'),
  createReadingSession: (data) =>
    request('/reading-sessions', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  listReadingSessions: () => request('/reading-sessions'),
  listBadges: () => request('/badges'),
  listUnlockedBadges: () => request('/badges/me'),
  unlockBadge: (code) =>
    request('/badges/unlock', {
      method: 'POST',
      body: JSON.stringify({ code }),
    }),
  getRecommendations: (mood) => {
    const query = mood ? `?mood=${encodeURIComponent(mood)}` : '';
    return request(`/recommendations${query}`);
  },
  addFriend: (friendId) =>
    request('/friends', {
      method: 'POST',
      body: JSON.stringify({ friendId }),
    }),
  listFriends: () => request('/friends'),
  removeFriend: (friendId) =>
    request(`/friends/${friendId}`, {
      method: 'DELETE',
    }),
  getFriendsRanking: () => request('/friends/ranking'),
};


