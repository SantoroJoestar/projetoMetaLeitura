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
  updateProfile: (data) =>
    request('/users/me', {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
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
  searchBooks: (query) => request(`/books/search-external?q=${encodeURIComponent(query ?? '')}`),
  updateBookProgress: (bookId, page) =>
    request(`/books/${bookId}/progress`, {
      method: 'PATCH',
      body: JSON.stringify({ page }),
    }),
  rateBook: (bookId, data) =>
    request(`/books/${bookId}/ratings`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  listBookRatings: (bookId) => request(`/books/${bookId}/ratings`),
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
      body: JSON.stringify({ receiverId: friendId }),
    }),
  listFriendRequests: () => request('/friends/requests'),
  respondFriendRequest: (requestId, action) =>
    request(`/friends/requests/${requestId}/respond`, {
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
  listPosts: ({ scope, communityId, limit } = {}) => {
    const params = new URLSearchParams();
    if (scope) params.set('scope', scope);
    if (communityId) params.set('communityId', communityId);
    if (limit) params.set('limit', String(limit));
    const query = params.toString();
    return request(query ? `/posts?${query}` : '/posts');
  },
  getPost: (postId) => request(`/posts/${postId}`),
  togglePostLike: (postId) =>
    request(`/posts/${postId}/like`, {
      method: 'POST',
    }),
  addPostComment: (postId, data) =>
    request(`/posts/${postId}/comments`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  removePostComment: (postId, commentId) =>
    request(`/posts/${postId}/comments/${commentId}`, {
      method: 'DELETE',
    }),
  deletePost: (postId) =>
    request(`/posts/${postId}`, {
      method: 'DELETE',
    }),
  listMessages: (type = 'general', targetId) => {
    if (type === 'general') {
      return request('/chat/general');
    }
    if (type === 'private') {
      return request(`/chat/private/${targetId}`);
    }
    if (type === 'community') {
      return request(`/chat/community/${targetId}`);
    }
    return [];
  },
  sendMessage: ({ type = 'general', targetId, content }) => {
    if (type === 'general') {
      return request('/chat/general', {
        method: 'POST',
        body: JSON.stringify({ content }),
      });
    }
    if (type === 'private') {
      return request(`/chat/private/${targetId}`, {
        method: 'POST',
        body: JSON.stringify({ content }),
      });
    }
    if (type === 'community') {
      return request(`/chat/community/${targetId}`, {
        method: 'POST',
        body: JSON.stringify({ content }),
      });
    }
    return Promise.resolve();
  },
  listCommunities: (search) => {
    const query = search ? `?search=${encodeURIComponent(search)}` : '';
    return request(`/communities${query}`);
  },
  listMyCommunities: () => request('/communities/me'),
  createCommunity: (data) =>
    request('/communities', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  listCommunityInvites: () => request('/communities/invites'),
  createCommunityInvite: (communityId, data) =>
    request(`/communities/${communityId}/invites`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  respondCommunityInvite: (inviteId, action) =>
    request(`/communities/invites/${inviteId}/respond`, {
      method: 'PATCH',
      body: JSON.stringify({ action }),
    }),
  joinCommunity: (communityId) =>
    request(`/communities/${communityId}/join`, {
      method: 'POST',
    }),
  leaveCommunity: (communityId) =>
    request(`/communities/${communityId}/leave`, {
      method: 'DELETE',
    }),
  listCommunityMembers: (communityId) => request(`/communities/${communityId}/members`),
  updateCommunity: (communityId, data) =>
    request(`/communities/${communityId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  removeCommunityMember: (communityId, memberId) =>
    request(`/communities/${communityId}/members/${memberId}`, {
      method: 'DELETE',
    }),
  updateCommunityMemberRole: (communityId, memberId, role) =>
    request(`/communities/${communityId}/members/${memberId}`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    }),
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
  setUserRole: (userId, role) =>
    request(`/users/${userId}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    }),
};


