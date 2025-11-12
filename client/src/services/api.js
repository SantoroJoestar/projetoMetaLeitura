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
  updateBook: (bookId, data) =>
    request(`/books/${bookId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteBook: (bookId) =>
    request(`/books/${bookId}`, {
      method: 'DELETE',
    }),
  searchBooks: async (query) => {
    const params = new URLSearchParams({ q: query });
    const response = await request(`/books/search?${params.toString()}`);
    return response?.results ?? [];
  },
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
  listFriends: () => request('/friends'),
  removeFriend: (friendId) =>
    request(`/friends/${friendId}`, {
      method: 'DELETE',
    }),
  getFriendsRanking: () => request('/friends/ranking'),
  sendFriendRequest: (friendId) =>
    request('/friends/requests', {
      method: 'POST',
      body: JSON.stringify({ friendId }),
    }),
  listFriendRequests: () => request('/friends/requests'),
  respondFriendRequest: (requestId, action) =>
    request(`/friends/requests/${requestId}`, {
      method: 'PATCH',
      body: JSON.stringify({ action }),
    }),
  listNotifications: () => request('/notifications'),
  markNotificationRead: (notificationId, read = true) =>
    request(`/notifications/${notificationId}/read`, {
      method: 'PATCH',
      body: JSON.stringify({ read }),
    }),
  markAllNotificationsRead: () =>
    request('/notifications/read-all', {
      method: 'POST',
    }),
  createPost: (data) =>
    request('/posts', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  listPosts: (scope) => {
    const params = new URLSearchParams();
    if (scope) {
      params.append('scope', scope);
    }
    const query = params.toString();
    return request(query ? `/posts?${query}` : '/posts');
  },
  listSharedSessionInvites: () => request('/reading-sessions/shared/invitations'),
  createSharedSessionInvite: (data) =>
    request('/reading-sessions/shared/invitations', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  respondSharedSessionInvite: (inviteId, action) =>
    request(`/reading-sessions/shared/invitations/${inviteId}/respond`, {
      method: 'PATCH',
      body: JSON.stringify({ action }),
    }),
  completeSharedSession: (inviteId, data) =>
    request(`/reading-sessions/shared/invitations/${inviteId}/complete`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  listChatGeneral: () => request('/chat/general'),
  sendChatGeneral: (content) =>
    request('/chat/general', {
      method: 'POST',
      body: JSON.stringify({ content }),
    }),
  listChatPrivate: (friendId) => request(`/chat/private/${friendId}`),
  sendChatPrivate: (friendId, content) =>
    request(`/chat/private/${friendId}`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    }),
};


