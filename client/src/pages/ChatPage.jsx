import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../contexts/AppContext.jsx';

const chatTabs = [
  { value: 'general', label: 'Chat geral' },
  { value: 'private', label: 'Chat com amigos' },
  { value: 'community', label: 'Comunidades' },
];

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
    socketConnected,
    loadChatHistory,
    sendRealtimeMessage,
    joinPrivateChat,
    leavePrivateChat,
    joinCommunityChat,
    leaveCommunityChat,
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
    () =>
      (myCommunities ?? []).sort((a, b) => a.name.localeCompare(b.name)),
    [myCommunities],
  );

  const chatStats = useMemo(
    () => ({
      friends: friends.length,
      communities: myCommunities.length,
      generalMessages: chatMessages.general?.length ?? 0,
      privateChannels: Object.keys(chatMessages.private ?? {}).length,
    }),
    [friends, myCommunities, chatMessages.general, chatMessages.private],
  );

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
      <section className="page">
        <header className="page__header">
          <h1>Chat</h1>
        </header>
        <p>Carregando informações do leitor...</p>
      </section>
    );
  }

  const resolveMessages = () => {
    if (activeTab === 'general') {
      return chatMessages.general ?? [];
    }
    if (activeTab === 'private' && selectedFriendId) {
      return chatMessages.private[selectedFriendId] ?? [];
    }
    if (activeTab === 'community' && selectedCommunityId) {
      return chatMessages.community[selectedCommunityId] ?? [];
    }
    return [];
  };

  const messages = resolveMessages();

  const selectedFriend = friends.find((friend) => friend.id === selectedFriendId) ?? null;
  const selectedCommunity =
    communitiesOptions.find((community) => community.id === selectedCommunityId) ?? null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!content.trim()) return;

    const payload = {
      content,
      type: activeTab,
      targetId:
        activeTab === 'private'
          ? selectedFriendId
          : activeTab === 'community'
          ? selectedCommunityId
          : null,
    };

    try {
      setIsSending(true);
      await sendRealtimeMessage(payload);
      setContent('');
    } catch (error) {
      console.error(error);
    } finally {
      setIsSending(false);
    }
  };

  const renderParticipantsSelector = () => {
    if (activeTab === 'private') {
      return (
        <div className="chat-selector">
          <label>
            Amigo
            <select
              value={selectedFriendId}
              onChange={async (event) => {
                const friendId = event.target.value;
                setSelectedFriendId(friendId);
                joinPrivateChat(friendId);
                await loadChatHistory('private', friendId);
              }}
            >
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
              Conversando com <strong>{selectedFriend.name}</strong>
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
              onChange={async (event) => {
                const communityId = event.target.value;
                setSelectedCommunityId(communityId);
                joinCommunityChat(communityId);
                await loadChatHistory('community', communityId);
              }}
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
    <section className="page">
      <section className="page-hero page-hero--soft">
        <div className="page-hero__meta">
          <span className="chip">Conversas</span>
          <h1 className="page-hero__title">Chat em tempo real</h1>
          <p className="page-hero__subtitle">
            Converse com seus amigos, participe do chat geral ou interaja com as comunidades que você acompanha.
          </p>

          <div className="metric-grid">
            <div className="metric-card">
              <span>Amigos conectados</span>
              <strong>{chatStats.friends}</strong>
              <small>Canais privados disponíveis</small>
            </div>
            <div className="metric-card">
              <span>Comunidades</span>
              <strong>{chatStats.communities}</strong>
              <small>Salas coletivas</small>
            </div>
            <div className="metric-card">
              <span>Mensagens gerais</span>
              <strong>{chatStats.generalMessages}</strong>
              <small>No canal aberto</small>
            </div>
            <div className="metric-card">
              <span>Canais privados</span>
              <strong>{chatStats.privateChannels}</strong>
              <small>Históricos disponíveis</small>
            </div>
          </div>
        </div>

        <div className="page-hero__figure">
          <div className="vision-highlight">
            <span>Status</span>
            <strong>{socketConnected ? 'Conectado' : 'Reconectando...'}</strong>
            <p>As mensagens são enviadas em tempo real. Se a conexão oscilar, aguarde alguns instantes.</p>
          </div>
        </div>
      </section>

      <div className="tabs">
        {chatTabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            className={`tab-button ${activeTab === tab.value ? 'tab-button--active' : ''}`}
            onClick={() => setActiveTab(tab.value)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {renderParticipantsSelector()}

      <section className="page-section">
        <div className="chat-card__header" style={{ paddingBottom: '0.75rem' }}>
          <h2>
            {activeTab === 'general' && 'Chat geral'}
            {activeTab === 'private' && (selectedFriend ? selectedFriend.name : 'Chat privado')}
            {activeTab === 'community' && (selectedCommunity ? selectedCommunity.name : 'Comunidades')}
          </h2>
          <small>{messages.length} mensagens</small>
        </div>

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
    </section>
  );
}


