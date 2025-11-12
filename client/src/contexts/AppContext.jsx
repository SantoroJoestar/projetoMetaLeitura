import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import PropTypes from 'prop-types';
import { api } from '../services/api.js';

const STORAGE_TOKEN_KEY = 'metaLeitura:token';
const STORAGE_USER_KEY = 'metaLeitura:user';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [token, setToken] = useState(() =>
    typeof window === 'undefined' ? null : localStorage.getItem(STORAGE_TOKEN_KEY),
  );
  const [currentUser, setCurrentUser] = useState(() => {
    if (typeof window === 'undefined') {
      return null;
    }
    const stored = localStorage.getItem(STORAGE_USER_KEY);
    return stored ? JSON.parse(stored) : null;
  });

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

  const [moodFilter, setMoodFilter] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);

  const isAuthenticated = Boolean(token && currentUser);

  const setTokenState = useCallback((value) => {
    setToken(value);
    if (typeof window !== 'undefined') {
      if (value) {
        localStorage.setItem(STORAGE_TOKEN_KEY, value);
      } else {
        localStorage.removeItem(STORAGE_TOKEN_KEY);
      }
    }
  }, []);

  const setUserState = useCallback((value) => {
    setCurrentUser(value);
    if (typeof window !== 'undefined') {
      if (value) {
        localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(value));
      } else {
        localStorage.removeItem(STORAGE_USER_KEY);
      }
    }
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
    setMoodFilter('');
  }, []);

  const resetSession = useCallback(() => {
    setTokenState(null);
    setUserState(null);
    clearDomainData();
  }, [setTokenState, setUserState, clearDomainData]);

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

  const persistAuth = useCallback(
    ({ token: sessionToken, user }) => {
      setTokenState(sessionToken);
      setUserState(user);
    },
    [setTokenState, setUserState],
  );

  const loadDomainData = useCallback(
    async (
      {
        withProfile = false,
        withRecommendations = true,
        manageInitializing = false,
      } = {},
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
        ]);

        if (profile) {
          setUserState(profile);
        }

        setBadges(badgesData);
        setBooks(booksData);
        setGoals(goalsData);
        setSessions(sessionsData);
        setUnlockedBadges(unlockedBadgesData);
        setFriends(friendsData);
        setRanking(rankingData);
        setUsers(usersData);
        setFriendRequests(friendRequestsData ?? { incoming: [], outgoing: [] });
        setNotifications(notificationsData ?? []);
        setSharedSessionInvites(sharedSessionInvitesData ?? []);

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
    [token, moodFilter, handleError, setUserState],
  );

  const unreadNotifications = useMemo(
    () => notifications.filter((notification) => !notification.readAt).length,
    [notifications],
  );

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
    );
  }, [token, currentUser, loadDomainData, clearDomainData]);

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

  const changeMood = useCallback(
    async (mood) => {
      setMoodFilter(mood);

      if (!token) {
        return;
      }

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
        await api.createReadingSession(payload);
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
        const response = await api.sendFriendRequest(friendId);

        if (response?.status === 'already_requested' && response.requestId) {
          await api.respondFriendRequest(response.requestId, 'accept');
          setFeedback('Convite cruzado aceito automaticamente. Agora vocês são amigos!');
        } else {
          setFeedback('Convite de amizade enviado!');
        }

        await loadDomainData({ withProfile: false, withRecommendations: false }, token);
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
        setFeedback(action === 'accept' ? 'Convite aceito! Amizade criada.' : 'Convite recusado.');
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
    async (notificationId, read = true) => {
      try {
        await api.markNotificationRead(notificationId, read);
        setNotifications((prev) =>
          prev.map((notification) =>
            notification.id === notificationId
              ? { ...notification, readAt: read ? new Date().toISOString() : null }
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

  const value = useMemo(
    () => ({
      isAuthenticated,
      isInitializing,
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
      moodFilter,
      feedback,
      loading,
      setFeedback,
      registerUser,
      signIn,
      signOut,
      createBook,
      updateBook,
      deleteBook,
      createGoal,
      registerSession,
      updateBookProgress,
      unlockBadge,
      changeMood,
      addFriend,
      removeFriend,
      refreshNotifications,
      markNotificationRead,
      markAllNotificationsRead,
      respondFriendRequest,
      createSharedSessionInvite,
      respondSharedSessionInvite,
      completeSharedSession,
      refreshSharedSessionInvites,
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
      moodFilter,
      feedback,
      loading,
      registerUser,
      signIn,
      signOut,
      createBook,
      updateBook,
      deleteBook,
      createGoal,
      registerSession,
      updateBookProgress,
      unlockBadge,
      changeMood,
      addFriend,
      removeFriend,
      refreshNotifications,
      markNotificationRead,
      markAllNotificationsRead,
      respondFriendRequest,
      createSharedSessionInvite,
      respondSharedSessionInvite,
      completeSharedSession,
      refreshSharedSessionInvites,
      loadDomainData,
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


