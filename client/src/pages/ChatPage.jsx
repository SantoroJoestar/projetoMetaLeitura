import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../contexts/AppContext.jsx';
import { api } from '../services/api.js';

const chatTabs = [
  { value: 'general', label: 'Chat geral' },
  { value: 'private', label: 'Chat com amigos' },
];

export function ChatPage() {
  const { currentUser, friends, users, isInitializing } = useApp();
  const [activeTab, setActiveTab] = useState('general');
  const [selectedFriendId, setSelectedFriendId] = useState('');
  const [messages, setMessages] = useState([]);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);

  const selectedFriend = useMemo(
    () => friends.find((friend) => friend.id === selectedFriendId) ?? null,
    [friends, selectedFriendId],
  );

  useEffect(() => {
    if (activeTab === 'private' && !selectedFriendId && friends.length > 0) {
      setSelectedFriendId(friends[0].id);
    }
  }, [activeTab, friends, selectedFriendId]);

  useEffect(() => {
    if (isInitializing || !currentUser) return;

    let isMounted = true;
    const loadMessages = async () => {
      try {
        setLoading(true);
        const data =
          activeTab === 'general'
            ? await api.listChatGeneral()
            : selectedFriendId
            ? await api.listChatPrivate(selectedFriendId)
            : [];
        if (isMounted) {
          setMessages(data ?? []);
        }
      } catch (error) {
        console.error(error);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadMessages();

    const interval = setInterval(loadMessages, 8000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [activeTab, selectedFriendId, isInitializing, currentUser]);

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

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!content.trim()) return;

    try {
      if (activeTab === 'general') {
        await api.sendChatGeneral(content);
        const data = await api.listChatGeneral();
        setMessages(data ?? []);
      } else if (selectedFriendId) {
        await api.sendChatPrivate(selectedFriendId, content);
        const data = await api.listChatPrivate(selectedFriendId);
        setMessages(data ?? []);
      }
      setContent('');
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <section className="page">
      <header className="page__header">
        <h1>Chat</h1>
        <p>Converse com todos os leitores ou com seus amigos para organizar leituras conjuntas.</p>
      </header>

      <div className="tabs">
        {chatTabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => setActiveTab(tab.value)}
            className={activeTab === tab.value ? 'tab tab--active' : 'tab'}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'private' && (
        <div className="card">
          <label>
            Escolha um amigo
            <select value={selectedFriendId} onChange={(event) => setSelectedFriendId(event.target.value)}>
              {friends.length === 0 ? (
                <option value="">Adicione amigos para conversar</option>
              ) : (
                friends.map((friend) => (
                  <option key={friend.id} value={friend.id}>
                    {friend.name}
                  </option>
                ))
              )}
            </select>
          </label>
          {selectedFriend && (
            <p className="chat-hint">
              Conversando com <strong>{selectedFriend.name}</strong>
            </p>
          )}
        </div>
      )}

      <article className="card">
        <h2>{activeTab === 'general' ? 'Sala geral' : 'Mensagens privadas'}</h2>

        {loading ? (
          <p>Carregando mensagens...</p>
        ) : (
          <ul className="chat">
            {messages.map((message) => {
              const author = users.find((user) => user.id === message.senderId);
              return (
                <li
                  key={message.id}
                  className={
                    message.senderId === currentUser.id ? 'chat__message chat__message--me' : 'chat__message'
                  }
                >
                  <header>
                    <strong>{author ? author.name : `@${message.senderId}`}</strong>
                    <span>
                      {new Date(message.createdAt ?? Date.now()).toLocaleTimeString('pt-BR', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </header>
                  <p>{message.content}</p>
                </li>
              );
            })}
          </ul>
        )}

        <form className="chat__form" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Escreva uma mensagem..."
            value={content}
            onChange={(event) => setContent(event.target.value)}
            required
          />
          <button type="submit">Enviar</button>
        </form>
      </article>
    </section>
  );
}


