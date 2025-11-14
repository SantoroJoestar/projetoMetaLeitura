import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../contexts/AppContext.jsx';

const chatTabs = [
  { value: 'general', label: 'Chat geral' },
  { value: 'private', label: 'Chat com amigos' },
  { value: 'community', label: 'Comunidades' },
];

const CHAT_CHANNEL = Object.freeze({
  GENERAL: 'general',
  PRIVATE: 'private',
  COMMUNITY: 'community',
});

function buildMessageKey(message, currentUserId) {
  if (message.channelType === 'general') return 'general';
  if (message.channelType === 'private') {
    return message.senderId === currentUserId ? message.recipientId : message.senderId;
  }
  if (message.channelType === 'community') {
    return message.communityId;
  }
  return null;
}

export function ChatPage() {
  const {
    currentUser,
    isInitializing,
    friends,
    myCommunities,
    users,
    chatMessages,
    chatUnread,
    socketConnected,
    loadChatHistory,
    sendRealtimeMessage,
    joinPrivateChat,
    leavePrivateChat,
    joinCommunityChat,
    leaveCommunityChat,
    markChatAsRead,
  } = useApp();

  const [activeTab, setActiveTab] = useState('general');
  const [selectedFriendId, setSelectedFriendId] = useState('');
  const [selectedCommunityId, setSelectedCommunityId] = useState('');
  const [content, setContent] = useState('');
  const [isSending, setIsSending] = useState(false);

  const messagesEndRef = useRef(null);

  const friendsOptions = useMemo(
    () => friends.sort((a, b) => a.name.localeCompare(b.name)),
    [friends],
  );

  const communitiesOptions = useMemo(
    () => (myCommunities ?? []).sort((a, b) => a.name.localeCompare(b.name)),
    [myCommunities],
  );

  const chatStats = useMemo(() => {
    const totalMessages = Object.values(chatMessages).reduce(
      (sum, list) => sum + (Array.isArray(list) ? list.length : Object.values(list).flat().length),
      0,
    );
    const activeFriends = friends.length;
    const activeCommunities = myCommunities.length;

    return {
      totalMessages,
      activeFriends,
      activeCommunities,
    };
  }, [chatMessages, friends, myCommunities]);

  useEffect(() => {
    if (!currentUser) return;
    loadChatHistory('general');
  }, [currentUser, loadChatHistory]);

  useEffect(() => {
    if (activeTab === 'private') {
      const friendId = selectedFriendId || friendsOptions[0]?.id || '';
      if (friendId) {
        setSelectedFriendId(friendId);
        joinPrivateChat(friendId);
        loadChatHistory('private', friendId);
        return () => {
          leavePrivateChat(friendId);
        };
      }
    }
    return undefined;
  }, [
    activeTab,
    selectedFriendId,
    friendsOptions,
    joinPrivateChat,
    leavePrivateChat,
    loadChatHistory,
  ]);

  useEffect(() => {
    if (activeTab === 'community') {
      const communityId = selectedCommunityId || communitiesOptions[0]?.id || '';
      if (communityId) {
        setSelectedCommunityId(communityId);
        joinCommunityChat(communityId);
        loadChatHistory('community', communityId);
        return () => {
          leaveCommunityChat(communityId);
        };
      }
    }
    return undefined;
  }, [
    activeTab,
    selectedCommunityId,
    communitiesOptions,
    joinCommunityChat,
    leaveCommunityChat,
    loadChatHistory,
  ]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, activeTab, selectedFriendId, selectedCommunityId]);

  if (isInitializing) {
    return null;
  }

  if (!currentUser) {
    return (
      <section className="home-dashboard chat-dashboard">
        <div className="home-dashboard__main">
          <section className="home-card">
            <h2>Carregando chat...</h2>
          </section>
        </div>
      </section>
    );
  }

  const messages = useMemo(() => {
    if (activeTab === 'general') {
      return chatMessages.general;
    }
    if (activeTab === 'private') {
      return chatMessages.private[selectedFriendId] ?? [];
    }
    if (activeTab === 'community') {
      return chatMessages.community[selectedCommunityId] ?? [];
    }
    return [];
  }, [activeTab, chatMessages, selectedFriendId, selectedCommunityId]);

  const selectedFriend = useMemo(
    () => friends.find((friend) => friend.id === selectedFriendId),
    [friends, selectedFriendId],
  );

  const selectedCommunity = useMemo(
    () => myCommunities.find((community) => community.id === selectedCommunityId),
    [myCommunities, selectedCommunityId],
  );

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!content.trim()) return;

    setIsSending(true);
    try {
      await sendRealtimeMessage({
        content,
        type: activeTab,
        targetId: activeTab === 'private' ? selectedFriendId : selectedCommunityId,
      });
      setContent('');
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error);
    } finally {
      setIsSending(false);
    }
  };

  useEffect(() => {
    if (activeTab === CHAT_CHANNEL.GENERAL) {
      markChatAsRead({ channelType: CHAT_CHANNEL.GENERAL });
    }
  }, [activeTab, markChatAsRead]);

  useEffect(() => {
    if (activeTab === CHAT_CHANNEL.PRIVATE && selectedFriendId) {
      markChatAsRead({ channelType: CHAT_CHANNEL.PRIVATE, targetId: selectedFriendId });
    }
  }, [activeTab, selectedFriendId, markChatAsRead]);

  useEffect(() => {
    if (activeTab === CHAT_CHANNEL.COMMUNITY && selectedCommunityId) {
      markChatAsRead({ channelType: CHAT_CHANNEL.COMMUNITY, targetId: selectedCommunityId });
    }
  }, [activeTab, selectedCommunityId, markChatAsRead]);

  const renderParticipantsSelector = () => {
    if (activeTab === 'private') {
      return (
        <div className="chat-selector">
          <label>
            Conversar com
            <select value={selectedFriendId} onChange={(event) => setSelectedFriendId(event.target.value)}>
              {friendsOptions.length === 0 ? (
                <option value="">Adicione amigos para conversar</option>
              ) : (
                friendsOptions.map((friend) => (
                  <option key={friend.id} value={friend.id}>
                    {friend.name}
                  </option>
                ))
              )}
            </select>
          </label>
          {selectedFriend && (
            <p>
              Chat privado com <strong>{selectedFriend.name}</strong>
            </p>
          )}
        </div>
      );
    }

    if (activeTab === 'community') {
      return (
        <div className="chat-selector">
          <label>
            Comunidade
            <select
              value={selectedCommunityId}
              onChange={(event) => setSelectedCommunityId(event.target.value)}
            >
              {communitiesOptions.length === 0 ? (
                <option value="">Entre em uma comunidade para conversar</option>
              ) : (
                communitiesOptions.map((community) => (
                  <option key={community.id} value={community.id}>
                    {community.name}
                  </option>
                ))
              )}
            </select>
          </label>
          {selectedCommunity && (
            <p>
              Canal da comunidade <strong>{selectedCommunity.name}</strong>
            </p>
          )}
        </div>
      );
    }

    return null;
  };

  return (
    <section className="home-dashboard chat-dashboard">
      <div className="home-dashboard__main">
        <section className="home-card home-card--hero">
          <header className="home-card__header">
            <div>
              <h2>Chat em tempo real</h2>
              <p>Converse com amigos, participe do chat geral e mantenha as comunidades engajadas.</p>
            </div>
          </header>
          <div className="home-subjects">
            <div className="home-subject">
              <strong>{chatStats.totalMessages}</strong>
              <span>Total de mensagens</span>
            </div>
            <div className="home-subject">
              <strong>{chatStats.activeFriends}</strong>
              <span>Amigos conectados</span>
            </div>
            <div className="home-subject">
              <strong>{chatStats.activeCommunities}</strong>
              <span>Comunidades ativas</span>
            </div>
          </div>
          <div className="summary" style={{ marginTop: '1rem' }}>
            <strong>Status do chat</strong>
            <span>
              Sua conexão está {socketConnected ? 'ativa e online' : 'sendo restabelecida'}.
              {socketConnected ? ' Mantenha o app aberto para não perder nenhuma mensagem.' : ''}
            </span>
          </div>
        </section>

        <section className="home-card">
          <header className="home-card__header">
            <div>
              <h3>Escolha o canal</h3>
              <small>Alterne entre geral, privado ou comunidades</small>
            </div>
            <div className="tabs">
              {chatTabs.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  className={`tab-button ${activeTab === tab.value ? 'tab-button--active' : ''}`}
                  onClick={() => setActiveTab(tab.value)}
                >
                  {tab.label}
                  {tab.value === 'general' && chatUnread.general ? ` (${chatUnread.general})` : ''}
                  {tab.value === 'private' && Object.keys(chatUnread.private ?? {}).length
                    ? ` (${Object.values(chatUnread.private ?? {}).reduce((acc, value) => acc + value, 0)})`
                    : ''}
                  {tab.value === 'community' && Object.keys(chatUnread.community ?? {}).length
                    ? ` (${Object.values(chatUnread.community ?? {}).reduce((acc, value) => acc + value, 0)})`
                    : ''}
                </button>
              ))}
            </div>
          </header>

          {renderParticipantsSelector()}
        </section>

        <section className="home-card">
          <header className="home-card__header">
            <div>
              <h3>
                {activeTab === 'general' && 'Chat geral'}
                {activeTab === 'private' && (selectedFriend ? selectedFriend.name : 'Chat privado')}
                {activeTab === 'community' && (selectedCommunity ? selectedCommunity.name : 'Comunidades')}
              </h3>
              <small>{messages.length} mensagens</small>
            </div>
          </header>

          <div className="chat__messages">
            {messages.length === 0 ? (
              <p className="chat__empty">Nenhuma mensagem por aqui. Comece a conversa!</p>
            ) : (
              <ul className="list">
                {messages.map((message) => {
                  const author = users.find((user) => user.id === message.senderId);
                  const isMine = message.senderId === currentUser.id;
                  const key = buildMessageKey(message, currentUser.id);

                  return (
                    <li
                      key={`${message.id}-${key}`}
                      className={`chat__message ${isMine ? 'chat__message--mine' : ''}`}
                    >
                      <div className="chat__message-content">
                        <header>
                          <strong>{isMine ? 'Você' : author?.name ?? 'Leitor'}</strong>
                          <span>{new Date(message.createdAt).toLocaleTimeString('pt-BR')}</span>
                        </header>
                        <p>{message.content}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form className="chat__form" onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Digite sua mensagem..."
              value={content}
              onChange={(event) => setContent(event.target.value)}
              disabled={
                isSending ||
                (activeTab === 'private' && !selectedFriendId) ||
                (activeTab === 'community' && !selectedCommunityId)
              }
              required
            />
            <button
              type="submit"
              className="button"
              disabled={
                isSending ||
                (activeTab === 'private' && !selectedFriendId) ||
                (activeTab === 'community' && !selectedCommunityId)
              }
            >
              {isSending ? 'Enviando...' : 'Enviar'}
            </button>
          </form>
        </section>
      </div>

      <aside className="home-dashboard__aside">
        <section className="home-aside-card">
          <header className="home-card__header">
            <div>
              <h3>Dicas rápidas</h3>
              <small>Organize seus canais</small>
            </div>
          </header>
          <ul className="home-aside-list">
            <li>
              <div>
                <strong>Use canais privados</strong>
                <span>Convide amigos para conversas focadas e evite ruído.</span>
              </div>
            </li>
            <li>
              <div>
                <strong>Comunidades ativas</strong>
                <span>Combine chats com posts para manter o grupo engajado.</span>
              </div>
            </li>
          </ul>
        </section>
      </aside>
    </section>
  );
}


