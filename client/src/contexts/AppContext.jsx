import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import PropTypes from 'prop-types';
import { io } from 'socket.io-client';
import { api } from '../services/api.js';

const STORAGE_TOKEN_KEY = 'metaLeitura:token';
const STORAGE_USER_KEY = 'metaLeitura:user';
const STORAGE_THEME_KEY = 'metaLeitura:theme';

const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3333/api/v1';
const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL ??
  (() => {
    const [origin] = API_BASE_URL.split('/api');
    return origin || 'http://localhost:3333';
  })();

const CHAT_RETENTION_MS = 24 * 60 * 60 * 1000;
const CHAT_CHANNEL = Object.freeze({
  GENERAL: 'general',
  PRIVATE: 'private',
  COMMUNITY: 'community',
});
const DAILY_QUOTES = [
  '“Um livro é um sonho que você segura nas mãos.” — Neil Gaiman',
  '“A leitura de um bom livro é um diálogo incessante.” — André Maurois',
  '“Livros são espelhos: só se vê neles o que a gente tem dentro.” — Carlos Ruiz Zafón',
  '“Sempre imaginei que o paraíso fosse uma espécie de biblioteca.” — Jorge Luis Borges',
  '“A leitura é para a mente o que o exercício é para o corpo.” — Joseph Addison',
];

const AppContext = createContext(null);

function resolveStoredJSON(key) {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function AppProvider({ children }) {
  const [token, setToken] = useState(() =>
    typeof window === 'undefined' ? null : localStorage.getItem(STORAGE_TOKEN_KEY),
  );
  const [currentUser, setCurrentUser] = useState(() => resolveStoredJSON(STORAGE_USER_KEY));

  const [books, setBooks] = useState([]);
  const [goals, setGoals] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [badges, setBadges] = useState([]);
  const [unlockedBadges, setUnlockedBadges] = useState([]);
  const [friends, setFriends] = useState([]);
  const [ranking, setRanking] = useState([]);
  const [friendRequests, setFriendRequests] = useState({ incoming: [], outgoing: [] });
  const [notifications, setNotifications] = useState([]);
  const [sharedSessionInvites, setSharedSessionInvites] = useState([]);
  const [users, setUsers] = useState([]);
  const [recommendations, setRecommendations] = useState([]);

  const [communities, setCommunities] = useState([]);
  const [myCommunities, setMyCommunities] = useState([]);
  const [communityMembers, setCommunityMembers] = useState({});
  const [communityInvites, setCommunityInvites] = useState([]);
  const [posts, setPosts] = useState([]);
  const [communityPosts, setCommunityPosts] = useState({});
  const [dailySuggestion, setDailySuggestion] = useState(null);
  const [showDailySuggestion, setShowDailySuggestion] = useState(false);

  const [chatMessages, setChatMessages] = useState({
    general: [],
    private: {},
    community: {},
  });
  const [chatUnread, setChatUnread] = useState({ general: 0, private: {}, community: {} });
  const [socketConnected, setSocketConnected] = useState(false);

  const [moodFilter, setMoodFilter] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);

  const [theme, setTheme] = useState(() =>
    typeof window === 'undefined' ? 'light' : localStorage.getItem(STORAGE_THEME_KEY) ?? 'light',
  );

  const socketRef = useRef(null);

  const isAuthenticated = Boolean(token && currentUser);

  useEffect(() => {
    const nextTheme = theme === 'dark' ? 'dark' : 'light';
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', nextTheme);
    }
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_THEME_KEY, nextTheme);
    }
  }, [theme]);

  const persistToken = useCallback((value) => {
    setToken(value);
    if (typeof window === 'undefined') return;
    if (value) {
      localStorage.setItem(STORAGE_TOKEN_KEY, value);
    } else {
      localStorage.removeItem(STORAGE_TOKEN_KEY);
    }
  }, []);

  const persistUser = useCallback((value) => {
    setCurrentUser(value);
    if (typeof window === 'undefined') return;
    if (value) {
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(value));
    } else {
      localStorage.removeItem(STORAGE_USER_KEY);
    }
  }, []);

  const disconnectSocket = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    setSocketConnected(false);
    setChatMessages({
      general: [],
      private: {},
      community: {},
    });
  }, []);

  const clearDomainData = useCallback(() => {
    setBooks([]);
    setGoals([]);
    setSessions([]);
    setBadges([]);
    setUnlockedBadges([]);
    setFriends([]);
    setRanking([]);
    setFriendRequests({ incoming: [], outgoing: [] });
    setNotifications([]);
    setSharedSessionInvites([]);
    setUsers([]);
    setRecommendations([]);
    setCommunities([]);
    setMyCommunities([]);
    setCommunityMembers({});
    setPosts([]);
    setCommunityPosts({});
    setMoodFilter('');
    setChatUnread({ general: 0, private: {}, community: {} });
    setCommunityInvites([]);
    setDailySuggestion(null);
    setShowDailySuggestion(false);
    disconnectSocket();
  }, [disconnectSocket]);

  const resetSession = useCallback(() => {
    persistToken(null);
    persistUser(null);
    clearDomainData();
  }, [persistToken, persistUser, clearDomainData]);

  const handleError = useCallback(
    (error) => {
      if (error?.status === 401) {
        resetSession();
        setFeedback('Sessão expirada. Faça login novamente.');
        return;
      }
      setFeedback(error?.message ?? 'Ops! Algo deu errado.');
    },
    [resetSession],
  );

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const persistAuth = useCallback(
    ({ token: sessionToken, user }) => {
      persistToken(sessionToken);
      persistUser(user);
    },
    [persistToken, persistUser],
  );

  const loadFeedPosts = useCallback(async () => {
    try {
      const feed = await api.listPosts({ scope: 'friends' });
      setPosts(feed ?? []);
    } catch (error) {
      handleError(error);
    }
  }, [handleError]);

  const filterRecentMessages = useCallback((messages = []) => {
    const now = Date.now();
    return messages.filter((message) => {
      const createdAt = new Date(message?.createdAt ?? message?.updatedAt ?? 0).getTime();
      if (Number.isNaN(createdAt)) {
        return true;
      }
      return now - createdAt <= CHAT_RETENTION_MS;
    });
  }, []);

  const loadCommunities = useCallback(async (search) => {
    try {
      const [discover, mine] = await Promise.all([
        api.listCommunities(search),
        api.listMyCommunities(),
      ]);
      setCommunities(discover ?? []);
      setMyCommunities(mine ?? []);
      return { discover: discover ?? [], mine: mine ?? [] };
    } catch (error) {
      handleError(error);
      return { discover: [], mine: [] };
    }
  }, [handleError]);

  const loadDomainData = useCallback(
    async (
      { withProfile = false, withRecommendations = true, manageInitializing = false } = {},
      authToken = token,
    ) => {
      if (!authToken) {
        if (manageInitializing) {
          setIsInitializing(false);
        }
        return;
      }

      if (manageInitializing) {
        setIsInitializing(true);
      }

      setLoading(true);
      try {
        const [
          profile,
          badgesData,
          booksData,
          goalsData,
          sessionsData,
          unlockedBadgesData,
          friendsData,
          rankingData,
          usersData,
          friendRequestsData,
          notificationsData,
          sharedSessionInvitesData,
          communityInvitesData,
        ] = await Promise.all([
          withProfile ? api.getProfile() : Promise.resolve(null),
          api.listBadges(),
          api.listBooks(),
          api.listGoals(),
          api.listReadingSessions(),
          api.listUnlockedBadges(),
          api.listFriends(),
          api.getFriendsRanking(),
          api.listUsers(),
          api.listFriendRequests(),
          api.listNotifications(),
          api.listSharedSessionInvites(),
          api.listCommunityInvites(),
        ]);

        if (profile) {
          persistUser(profile);
        }

        setBadges(badgesData ?? []);
        setBooks(booksData ?? []);
        setGoals(goalsData ?? []);
        setSessions(sessionsData ?? []);
        setUnlockedBadges(unlockedBadgesData ?? []);
        setFriends(friendsData ?? []);
        setRanking(rankingData ?? []);
        setUsers(usersData ?? []);
        setFriendRequests(friendRequestsData ?? { incoming: [], outgoing: [] });
        setNotifications(notificationsData ?? []);
        setSharedSessionInvites(sharedSessionInvitesData ?? []);
        setCommunityInvites(communityInvitesData ?? []);

        await Promise.all([loadFeedPosts(), loadCommunities()]);

        if (withRecommendations) {
          const response = await api.getRecommendations(moodFilter);
          setRecommendations(response?.recommendations ?? []);
        }
      } catch (error) {
        handleError(error);
      } finally {
        setLoading(false);
        if (manageInitializing) {
          setIsInitializing(false);
        }
      }
    },
    [token, moodFilter, handleError, persistUser, loadFeedPosts, loadCommunities],
  );

  const unreadNotifications = useMemo(
    () => notifications.filter((notification) => !notification.readAt).length,
    [notifications],
  );

  const chatUnreadTotal = useMemo(() => {
    const privateUnread = Object.values(chatUnread.private ?? {}).reduce((sum, count) => sum + count, 0);
    const communityUnread = Object.values(chatUnread.community ?? {}).reduce((sum, count) => sum + count, 0);
    return (chatUnread.general ?? 0) + privateUnread + communityUnread;
  }, [chatUnread]);

  const computeDailySuggestion = useCallback(() => {
    const pool = (recommendations?.length ? recommendations : books) ?? [];
    if (!pool.length) {
      return null;
    }

    const pick = pool[Math.floor(Math.random() * pool.length)];
    const matchedBook =
      books.find((book) => book.id === pick.id || book.title === pick.title) ?? null;

    const suggestion = {
      id: matchedBook?.id ?? pick.id ?? null,
      title: pick.title ?? matchedBook?.title ?? 'Nova leitura',
      author: pick.author ?? matchedBook?.author ?? 'Autor desconhecido',
      coverUrl: pick.coverUrl ?? matchedBook?.coverUrl ?? null,
      reason:
        pick.reason ??
        (matchedBook?.genre
          ? `Um toque de ${matchedBook.genre} para o seu momento.`
          : 'Uma leitura especial para hoje.'),
      quote: DAILY_QUOTES[Math.floor(Math.random() * DAILY_QUOTES.length)],
    };

    return suggestion;
  }, [books, recommendations]);

  useEffect(() => {
    if (!token) {
      setIsInitializing(false);
      clearDomainData();
      return;
    }

    loadDomainData(
      {
        withProfile: !currentUser,
        manageInitializing: true,
      },
      token,
      theme,
    );
  }, [token, currentUser, loadDomainData, clearDomainData]);

  useEffect(() => {
    if (!isAuthenticated || !currentUser) {
      disconnectSocket();
      return;
    }

    const socket = io(SOCKET_URL, {
      auth: { userId: currentUser.id },
      transports: ['websocket'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setSocketConnected(true);
      socket.emit('chat:join_general');
    });

    socket.on('disconnect', () => {
      setSocketConnected(false);
    });

    socket.on('chat:message', (message) => {
      setChatMessages((prev) => {
        const sanitize = (list) => filterRecentMessages(list);
        if (message.channelType === CHAT_CHANNEL.GENERAL) {
          return {
            ...prev,
            general: sanitize([...prev.general, message]),
          };
        }
        if (message.channelType === CHAT_CHANNEL.PRIVATE) {
          const key = message.senderId === currentUser.id ? message.recipientId : message.senderId;
          const previous = prev.private[key] ?? [];
          return {
            ...prev,
            private: {
              ...prev.private,
              [key]: sanitize([...previous, message]),
            },
          };
        }
        if (message.channelType === CHAT_CHANNEL.COMMUNITY) {
          const previous = prev.community[message.communityId] ?? [];
          return {
            ...prev,
            community: {
              ...prev.community,
              [message.communityId]: sanitize([...previous, message]),
            },
          };
        }
        return prev;
      });

      const isOwnMessage = message.senderId === currentUser.id;
      if (isOwnMessage) {
        return;
      }

      setChatUnread((prev) => {
        if (message.channelType === CHAT_CHANNEL.GENERAL) {
          return { ...prev, general: (prev.general ?? 0) + 1 };
        }

        if (message.channelType === CHAT_CHANNEL.PRIVATE) {
          const otherId = message.senderId;
          return {
            ...prev,
            private: {
              ...prev.private,
              [otherId]: (prev.private?.[otherId] ?? 0) + 1,
            },
          };
        }

        if (message.channelType === CHAT_CHANNEL.COMMUNITY && message.communityId) {
          return {
            ...prev,
            community: {
              ...prev.community,
              [message.communityId]: (prev.community?.[message.communityId] ?? 0) + 1,
            },
          };
        }

        return prev;
      });
    });

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('chat:message');
      socket.disconnect();
      socketRef.current = null;
    };
  }, [isAuthenticated, currentUser, disconnectSocket]);

  useEffect(() => {
    if (!isAuthenticated || !books.length) {
      return;
    }

    if (typeof window === 'undefined') {
      return;
    }

    const todayKey = new Date().toISOString().slice(0, 10);
    const storedDate = localStorage.getItem('metaLeitura:lastSuggestionDate');
    const storedSuggestion = localStorage.getItem('metaLeitura:lastSuggestion');

    if (storedDate === todayKey && storedSuggestion) {
      try {
        const parsed = JSON.parse(storedSuggestion);
        setDailySuggestion(parsed);
        setShowDailySuggestion(false);
        return;
      } catch {
        // ignora dados inválidos
      }
    }

    const suggestion = computeDailySuggestion();
    if (!suggestion) {
      setDailySuggestion(null);
      setShowDailySuggestion(false);
      return;
    }

    setDailySuggestion(suggestion);
    setShowDailySuggestion(true);
    localStorage.setItem('metaLeitura:lastSuggestionDate', todayKey);
    localStorage.setItem('metaLeitura:lastSuggestion', JSON.stringify(suggestion));
  }, [isAuthenticated, books, computeDailySuggestion]);

  const signOut = useCallback(() => {
    resetSession();
    setFeedback(null);
  }, [resetSession]);

  const registerUser = useCallback(
    async ({ name, email, password, preferredGenres }) => {
      try {
        setLoading(true);
        const session = await api.register({ name, email, password, preferredGenres });
        persistAuth(session);
        await loadDomainData({ withProfile: false }, session.token);
        setFeedback('Cadastro realizado com sucesso!');
      } catch (error) {
        handleError(error);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [persistAuth, loadDomainData, handleError],
  );

  const signIn = useCallback(
    async ({ email, password }) => {
      try {
        setLoading(true);
        const session = await api.login({ email, password });
        persistAuth(session);
        await loadDomainData({ withProfile: false }, session.token);
        setFeedback('Login realizado com sucesso!');
      } catch (error) {
        handleError(error);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [persistAuth, loadDomainData, handleError],
  );

  const updateProfile = useCallback(
    async (payload) => {
      try {
        setLoading(true);
        const updatedUser = await api.updateProfile(payload);
        persistUser(updatedUser);
        setFeedback('Perfil atualizado com sucesso!');
        return updatedUser;
      } catch (error) {
        handleError(error);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [handleError, persistUser],
  );

  const setUserRole = useCallback(
    async (userId, role) => {
      try {
        setLoading(true);
        const updatedUser = await api.setUserRole(userId, role);
        if (userId === currentUser?.id) {
          persistUser(updatedUser);
        }
        setFeedback('Cargo atualizado.');
        return updatedUser;
      } catch (error) {
        handleError(error);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [currentUser?.id, handleError, persistUser],
  );

  const changeMood = useCallback(
    async (mood) => {
      setMoodFilter(mood);
      if (!token) return;
      try {
        const response = await api.getRecommendations(mood);
        setRecommendations(response?.recommendations ?? []);
      } catch (error) {
        handleError(error);
      }
    },
    [token, handleError],
  );

  const createBook = useCallback(
    async (payload) => {
      try {
        setLoading(true);
        await api.createBook(payload);
        await loadDomainData({ withProfile: false }, token);
        setFeedback('Livro cadastrado!');
      } catch (error) {
        handleError(error);
      } finally {
        setLoading(false);
      }
    },
    [loadDomainData, token, handleError],
  );

  const updateBook = useCallback(
    async (bookId, payload) => {
      try {
        setLoading(true);
        await api.updateBook(bookId, payload);
        await loadDomainData({ withProfile: false, withRecommendations: false }, token);
        setFeedback('Livro atualizado com sucesso!');
      } catch (error) {
        handleError(error);
      } finally {
        setLoading(false);
      }
    },
    [loadDomainData, token, handleError],
  );

  const deleteBook = useCallback(
    async (bookId) => {
      try {
        setLoading(true);
        await api.deleteBook(bookId);
        await loadDomainData({ withProfile: false, withRecommendations: false }, token);
        setFeedback('Livro removido.');
      } catch (error) {
        handleError(error);
      } finally {
        setLoading(false);
      }
    },
    [loadDomainData, token, handleError],
  );

  const rateBook = useCallback(
    async (bookId, data) => {
      try {
        setLoading(true);
        await api.rateBook(bookId, data);
        await loadDomainData({ withProfile: false, withRecommendations: false }, token);
        setFeedback('Avaliação registrada!');
      } catch (error) {
        handleError(error);
      } finally {
        setLoading(false);
      }
    },
    [loadDomainData, token, handleError],
  );

  const listBookRatings = useCallback(
    async (bookId) => {
      try {
        const ratings = await api.listBookRatings(bookId);
        return ratings ?? [];
      } catch (error) {
        handleError(error);
        return [];
      }
    },
    [handleError],
  );

  const createGoal = useCallback(
    async (payload) => {
      try {
        setLoading(true);
        await api.createGoal(payload);
        await loadDomainData({ withProfile: false }, token);
        setFeedback('Meta registrada!');
      } catch (error) {
        handleError(error);
      } finally {
        setLoading(false);
      }
    },
    [loadDomainData, token, handleError],
  );

  const registerSession = useCallback(
    async (payload) => {
      try {
        setLoading(true);
        const response = await api.createReadingSession(payload);
        if (response?.session) {
          setSessions((prev) => [response.session, ...prev]);
        }
        await loadDomainData({ withProfile: false }, token);
        setFeedback('Sessão de leitura registrada!');
      } catch (error) {
        handleError(error);
      } finally {
        setLoading(false);
      }
    },
    [loadDomainData, token, handleError],
  );

  const updateBookProgress = useCallback(
    async (bookId, page) => {
      try {
        setLoading(true);
        await api.updateBookProgress(bookId, page);
        await loadDomainData({ withProfile: false, withRecommendations: false }, token);
        setFeedback('Progresso atualizado!');
      } catch (error) {
        handleError(error);
      } finally {
        setLoading(false);
      }
    },
    [loadDomainData, token, handleError],
  );

  const unlockBadge = useCallback(
    async (code) => {
      try {
        setLoading(true);
        await api.unlockBadge(code);
        await loadDomainData({ withProfile: false }, token);
        setFeedback('Recompensa liberada!');
      } catch (error) {
        handleError(error);
      } finally {
        setLoading(false);
      }
    },
    [loadDomainData, token, handleError],
  );

  const addFriend = useCallback(
    async (friendId) => {
      try {
        setLoading(true);
        await api.sendFriendRequest(friendId);
        await loadDomainData({ withProfile: false, withRecommendations: false }, token);
        setFeedback('Convite de amizade enviado!');
      } catch (error) {
        handleError(error);
      } finally {
        setLoading(false);
      }
    },
    [loadDomainData, token, handleError],
  );

  const respondFriendRequest = useCallback(
    async (requestId, action) => {
      try {
        setLoading(true);
        await api.respondFriendRequest(requestId, action);
        await loadDomainData({ withProfile: false, withRecommendations: false }, token);
        setFeedback(action === 'accept' ? 'Convite aceito!' : 'Convite recusado.');
      } catch (error) {
        handleError(error);
      } finally {
        setLoading(false);
      }
    },
    [loadDomainData, token, handleError],
  );

  const removeFriend = useCallback(
    async (friendId) => {
      try {
        setLoading(true);
        await api.removeFriend(friendId);
        await loadDomainData({ withProfile: false, withRecommendations: false }, token);
        setFeedback('Amizade removida.');
      } catch (error) {
        handleError(error);
      } finally {
        setLoading(false);
      }
    },
    [loadDomainData, token, handleError],
  );

  const refreshNotifications = useCallback(async () => {
    try {
      const notificationsData = await api.listNotifications();
      setNotifications(notificationsData ?? []);
    } catch (error) {
      handleError(error);
    }
  }, [handleError]);

  const markNotificationRead = useCallback(
    async (notificationId) => {
      try {
        await api.markNotificationRead(notificationId, true);
        setNotifications((prev) =>
          prev.map((notification) =>
            notification.id === notificationId
              ? { ...notification, readAt: new Date().toISOString() }
              : notification,
          ),
        );
      } catch (error) {
        handleError(error);
      }
    },
    [handleError],
  );

  const markAllNotificationsRead = useCallback(async () => {
    try {
      await api.markAllNotificationsRead();
      setNotifications((prev) =>
        prev.map((notification) => ({
          ...notification,
          readAt: notification.readAt ?? new Date().toISOString(),
        })),
      );
    } catch (error) {
      handleError(error);
    }
  }, [handleError]);

  const refreshSharedSessionInvites = useCallback(async () => {
    try {
      const invites = await api.listSharedSessionInvites();
      setSharedSessionInvites(invites ?? []);
    } catch (error) {
      handleError(error);
    }
  }, [handleError]);

  const createSharedSessionInvite = useCallback(
    async ({ participantId, bookId, durationMinutes, scheduledAt }) => {
      try {
        setLoading(true);
        await api.createSharedSessionInvite({
          participantId,
          bookId,
          durationMinutes,
          scheduledAt,
        });
        await refreshSharedSessionInvites();
        setFeedback('Convite enviado!');
      } catch (error) {
        handleError(error);
      } finally {
        setLoading(false);
      }
    },
    [refreshSharedSessionInvites, handleError],
  );

  const respondSharedSessionInvite = useCallback(
    async (inviteId, action) => {
      try {
        setLoading(true);
        await api.respondSharedSessionInvite(inviteId, action);
        await Promise.all([refreshSharedSessionInvites(), refreshNotifications()]);
      } catch (error) {
        handleError(error);
      } finally {
        setLoading(false);
      }
    },
    [refreshSharedSessionInvites, refreshNotifications, handleError],
  );

  const completeSharedSession = useCallback(
    async (inviteId, payload) => {
      try {
        setLoading(true);
        await api.completeSharedSession(inviteId, payload);
        await Promise.all([
          refreshSharedSessionInvites(),
          loadDomainData({ withProfile: false }, token),
        ]);
        setFeedback('Sessão compartilhada registrada para ambos!');
      } catch (error) {
        handleError(error);
      } finally {
        setLoading(false);
      }
    },
    [refreshSharedSessionInvites, loadDomainData, token, handleError],
  );

  const listPosts = useCallback(
    async ({ scope = 'friends', communityId, limit } = {}) => {
      try {
        const response = await api.listPosts({ scope, communityId, limit });
        if (scope === 'friends') {
          setPosts(response ?? []);
        } else if (scope === 'community' && communityId) {
          setCommunityPosts((prev) => ({
            ...prev,
            [communityId]: response ?? [],
          }));
        }
        return response ?? [];
      } catch (error) {
        handleError(error);
        return [];
      }
    },
    [handleError],
  );

  const getPost = useCallback(
    async (postId) => {
      try {
        const post = await api.getPost(postId);
        return post ?? null;
      } catch (error) {
        handleError(error);
        return null;
      }
    },
    [handleError],
  );

  const createPost = useCallback(
    async (payload) => {
      try {
        setLoading(true);
        await api.createPost(payload);
        setFeedback('Publicação criada!');
        if (payload?.communityId) {
          await listPosts({ scope: 'community', communityId: payload.communityId });
        } else {
          await listPosts({ scope: 'friends' });
        }
      } catch (error) {
        handleError(error);
      } finally {
        setLoading(false);
      }
    },
    [listPosts, handleError],
  );

  const togglePostLike = useCallback(
    async (postId, { scope = 'friends', communityId } = {}) => {
      try {
        await api.togglePostLike(postId);
        await listPosts({ scope, communityId });
      } catch (error) {
        handleError(error);
      }
    },
    [listPosts, handleError],
  );

  const addPostComment = useCallback(
    async (postId, data, { scope = 'friends', communityId } = {}) => {
      try {
        await api.addPostComment(postId, data);
        await listPosts({ scope, communityId });
      } catch (error) {
        handleError(error);
      }
    },
    [listPosts, handleError],
  );

  const removePostComment = useCallback(
    async (postId, commentId, { scope = 'friends', communityId } = {}) => {
      try {
        await api.removePostComment(postId, commentId);
        await listPosts({ scope, communityId });
      } catch (error) {
        handleError(error);
      }
    },
    [listPosts, handleError],
  );

  const deletePost = useCallback(
    async (postId, { scope = 'friends', communityId } = {}) => {
      try {
        await api.deletePost(postId);
        await listPosts({ scope, communityId });
        setFeedback('Publicação removida.');
      } catch (error) {
        handleError(error);
        throw error;
      }
    },
    [listPosts, handleError],
  );

  const refreshCommunityMembers = useCallback(
     async (communityId) => {
       try {
         const members = await api.listCommunityMembers(communityId);
         setCommunityMembers((prev) => ({
           ...prev,
           [communityId]: members ?? [],
         }));
         return members ?? [];
       } catch (error) {
         handleError(error);
         return [];
       }
     },
     [handleError],
   );

  const createCommunity = useCallback(
    async (payload) => {
      try {
        setLoading(true);
        const response = await api.createCommunity(payload);
        await loadCommunities();
        setFeedback('Comunidade criada com sucesso!');
        return response;
      } catch (error) {
        handleError(error);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [loadCommunities, handleError],
  );

  const joinCommunity = useCallback(
    async (communityId) => {
      try {
        setLoading(true);
        const membership = await api.joinCommunity(communityId);
        await Promise.all([loadCommunities(), refreshCommunityMembers(communityId)]);
        return membership;
      } catch (error) {
        handleError(error);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [loadCommunities, refreshCommunityMembers, handleError],
  );

  const leaveCommunity = useCallback(
    async (communityId) => {
      try {
        setLoading(true);
        await api.leaveCommunity(communityId);
        await Promise.all([loadCommunities(), refreshCommunityMembers(communityId)]);
      } catch (error) {
        handleError(error);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [loadCommunities, refreshCommunityMembers, handleError],
  );

  const updateCommunity = useCallback(
    async (communityId, payload) => {
      try {
        setLoading(true);
        const updated = await api.updateCommunity(communityId, payload);
        await Promise.all([loadCommunities(), refreshCommunityMembers(communityId)]);
        setFeedback('Comunidade atualizada!');
        return updated;
      } catch (error) {
        handleError(error);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [loadCommunities, refreshCommunityMembers, handleError],
  );

  const removeCommunityMember = useCallback(
    async (communityId, memberId) => {
      try {
        setLoading(true);
        await api.removeCommunityMember(communityId, memberId);
        await refreshCommunityMembers(communityId);
        setFeedback('Membro removido da comunidade.');
      } catch (error) {
        handleError(error);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [refreshCommunityMembers, handleError],
  );

  const updateCommunityMemberRole = useCallback(
    async (communityId, memberId, role) => {
      try {
        setLoading(true);
        const membership = await api.updateCommunityMemberRole(communityId, memberId, role);
        await refreshCommunityMembers(communityId);
        setFeedback('Permissões atualizadas.');
        return membership;
      } catch (error) {
        handleError(error);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [refreshCommunityMembers, handleError],
  );

  const refreshCommunityInvites = useCallback(async () => {
    try {
      const invites = await api.listCommunityInvites();
      setCommunityInvites(invites ?? []);
      return invites ?? [];
    } catch (error) {
      handleError(error);
      return [];
    }
  }, [handleError]);

  const createCommunityInvite = useCallback(
    async (communityId, inviteeId) => {
      try {
        setLoading(true);
        await api.createCommunityInvite(communityId, { inviteeId });
        await refreshCommunityInvites();
        setFeedback('Convite enviado com sucesso!');
      } catch (error) {
        handleError(error);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [handleError, refreshCommunityInvites],
  );

  const respondCommunityInvite = useCallback(
    async (inviteId, action) => {
      try {
        setLoading(true);
        await api.respondCommunityInvite(inviteId, action);
        await Promise.all([refreshCommunityInvites(), loadDomainData({ withProfile: false }, token)]);
      } catch (error) {
        handleError(error);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [handleError, refreshCommunityInvites, loadDomainData, token],
  );

  const loadChatHistory = useCallback(
    async (type = 'general', targetId = null) => {
      try {
        const messages = await api.listMessages(type, targetId);
        const filtered = filterRecentMessages(messages);
        setChatMessages((prev) => {
          if (type === 'general') {
            return { ...prev, general: filtered };
          }
          if (type === 'private') {
            return {
              ...prev,
              private: {
                ...prev.private,
                [targetId]: filtered,
              },
            };
          }
          if (type === 'community') {
            return {
              ...prev,
              community: {
                ...prev.community,
                [targetId]: filtered,
              },
            };
          }
          return prev;
        });
        return filtered;
      } catch (error) {
        handleError(error);
        return [];
      }
    },
    [handleError, filterRecentMessages],
  );

  const joinPrivateChat = useCallback((friendId) => {
    socketRef.current?.emit('chat:join_private', { friendId });
  }, []);

  const leavePrivateChat = useCallback((friendId) => {
    socketRef.current?.emit('chat:leave_private', { friendId });
  }, []);

  const joinCommunityChat = useCallback((communityId) => {
    socketRef.current?.emit('chat:join_community', { communityId });
  }, []);

  const leaveCommunityChat = useCallback((communityId) => {
    socketRef.current?.emit('chat:leave_community', { communityId });
  }, []);

  const sendRealtimeMessage = useCallback(
    ({ content, type = 'general', targetId = null }) =>
      new Promise((resolve, reject) => {
        if (!socketRef.current) {
          reject(new Error('Conexão com o chat não está ativa.'));
          return;
        }

        const payload = {
          content,
          channelType: type,
          recipientId: type === 'private' ? targetId : undefined,
          communityId: type === 'community' ? targetId : undefined,
        };

        socketRef.current.emit('chat:send', payload, (response) => {
          if (response?.status === 'ok') {
            resolve(response.message);
          } else {
            reject(new Error(response?.message ?? 'Não foi possível enviar a mensagem.'));
          }
        });
      }),
    [],
  );

  const markChatAsRead = useCallback(({ channelType, targetId } = {}) => {
    setChatUnread((prev) => {
      if (channelType === CHAT_CHANNEL.GENERAL) {
        return { ...prev, general: 0 };
      }

      if (channelType === CHAT_CHANNEL.PRIVATE && targetId) {
        const nextPrivate = { ...prev.private };
        delete nextPrivate[targetId];
        return { ...prev, private: nextPrivate };
      }

      if (channelType === CHAT_CHANNEL.COMMUNITY && targetId) {
        const nextCommunity = { ...prev.community };
        delete nextCommunity[targetId];
        return { ...prev, community: nextCommunity };
      }

      return prev;
    });
  }, []);

  const dismissDailySuggestion = useCallback(() => {
    setShowDailySuggestion(false);
  }, []);

  const searchCommunities = useCallback(
    async (term) => {
      const result = await loadCommunities(term);
      return result.discover;
    },
    [loadCommunities],
  );

  const value = useMemo(
    () => ({
      isAuthenticated,
      isInitializing,
      theme,
      token,
      currentUser,
      books,
      goals,
      sessions,
      badges,
      userBadges: unlockedBadges,
      friends,
      ranking,
      friendRequests,
      notifications,
      unreadNotifications,
      sharedSessionInvites,
      users,
      recommendations,
      communities,
      myCommunities,
      communityMembers,
      communityInvites,
      posts,
      communityPosts,
      chatMessages,
      socketConnected,
      chatUnread,
      chatUnreadTotal,
      moodFilter,
      feedback,
      loading,
      toggleTheme,
      setFeedback,
      registerUser,
      signIn,
      updateProfile,
      setUserRole,
      signOut,
      createBook,
      updateBook,
      deleteBook,
      rateBook,
      listBookRatings,
      createGoal,
      registerSession,
      updateBookProgress,
      unlockBadge,
      changeMood,
      addFriend,
      removeFriend,
      respondFriendRequest,
      refreshNotifications,
      markNotificationRead,
      markAllNotificationsRead,
      createSharedSessionInvite,
      respondSharedSessionInvite,
      completeSharedSession,
      refreshSharedSessionInvites,
      createPost,
      listPosts,
      togglePostLike,
      addPostComment,
      removePostComment,
      getPost,
      deletePost,
      createCommunity,
      joinCommunity,
      leaveCommunity,
      updateCommunity,
      refreshCommunityMembers,
      removeCommunityMember,
      updateCommunityMemberRole,
      createCommunityInvite,
      respondCommunityInvite,
      refreshCommunityInvites,
      searchCommunities,
      dailySuggestion,
      showDailySuggestion,
      dismissDailySuggestion,
      loadChatHistory,
      joinPrivateChat,
      leavePrivateChat,
      joinCommunityChat,
      leaveCommunityChat,
      sendRealtimeMessage,
      markChatAsRead,
      refreshUserData: () => loadDomainData({ withProfile: true }, token),
    }),
    [
      isAuthenticated,
      isInitializing,
      token,
      currentUser,
      books,
      goals,
      sessions,
      badges,
      unlockedBadges,
      friends,
      ranking,
      friendRequests,
      notifications,
      unreadNotifications,
      sharedSessionInvites,
      users,
      recommendations,
      communities,
      myCommunities,
      communityMembers,
      communityInvites,
      posts,
      communityPosts,
      chatMessages,
      socketConnected,
      chatUnread,
      chatUnreadTotal,
      moodFilter,
      feedback,
      loading,
      registerUser,
      signIn,
      updateProfile,
      setUserRole,
      signOut,
      createBook,
      updateBook,
      deleteBook,
      rateBook,
      listBookRatings,
      createGoal,
      registerSession,
      updateBookProgress,
      unlockBadge,
      changeMood,
      addFriend,
      removeFriend,
      respondFriendRequest,
      refreshNotifications,
      markNotificationRead,
      markAllNotificationsRead,
      createSharedSessionInvite,
      respondSharedSessionInvite,
      completeSharedSession,
      refreshSharedSessionInvites,
      createPost,
      listPosts,
      togglePostLike,
      addPostComment,
      removePostComment,
      getPost,
      deletePost,
      createCommunity,
      joinCommunity,
      leaveCommunity,
      updateCommunity,
      refreshCommunityMembers,
      removeCommunityMember,
      updateCommunityMemberRole,
      createCommunityInvite,
      respondCommunityInvite,
      refreshCommunityInvites,
      searchCommunities,
      dailySuggestion,
      showDailySuggestion,
      dismissDailySuggestion,
      loadChatHistory,
      joinPrivateChat,
      leavePrivateChat,
      joinCommunityChat,
      leaveCommunityChat,
      sendRealtimeMessage,
      markChatAsRead,
      loadDomainData,
      setFeedback,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

AppProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export function useApp() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error('useApp deve ser usado dentro de AppProvider');
  }

  return context;
}
