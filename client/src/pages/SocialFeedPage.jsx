import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../contexts/AppContext.jsx';
import { api } from '../services/api.js';

const tabs = [
  { value: 'friends', label: 'Amigos' },
  { value: 'public', label: 'Público' },
  { value: 'me', label: 'Minhas postagens' },
];

export function SocialFeedPage() {
  const { currentUser, isInitializing, friends, users } = useApp();
  const [scope, setScope] = useState('friends');
  const [posts, setPosts] = useState([]);
  const [content, setContent] = useState('');
  const [visibility, setVisibility] = useState('friends');
  const [loading, setLoading] = useState(false);

  const totalFriends = friends.length;

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      try {
        setLoading(true);
        const data = await api.listPosts(scope);
        if (isMounted) {
          setPosts(data ?? []);
        }
      } catch (error) {
        console.error(error);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      isMounted = false;
    };
  }, [scope]);

  if (isInitializing) {
    return null;
  }

  if (!currentUser) {
    return (
      <section className="page">
        <header className="page__header">
          <h1>Publicações</h1>
        </header>
        <p>Carregando informações do leitor...</p>
      </section>
    );
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!content.trim()) return;

    try {
      await api.createPost({ content, visibility });
      setContent('');
      const updated = await api.listPosts(scope);
      setPosts(updated ?? []);
    } catch (error) {
      console.error(error);
    }
  };

  const feedTitle = useMemo(() => {
    switch (scope) {
      case 'friends':
        return 'Feed dos amigos';
      case 'public':
        return 'Feed público';
      case 'me':
        return 'Minhas resenhas';
      default:
        return 'Publicações';
    }
  }, [scope]);

  return (
    <section className="page">
      <header className="page__header">
        <h1>Resenhas e opiniões</h1>
        <p>Compartilhe com a comunidade suas impressões e acompanhe o que estão lendo.</p>
      </header>

      <article className="card">
        <h2>Nova publicação</h2>
        <form className="form" onSubmit={handleSubmit}>
          <textarea
            rows={4}
            placeholder="Escreva sobre o livro, um trecho favorito ou uma reflexão..."
            value={content}
            onChange={(event) => setContent(event.target.value)}
            required
          />

          <div className="form__row">
            <label>
              Visibilidade
              <select value={visibility} onChange={(event) => setVisibility(event.target.value)}>
                <option value="friends">Amigos ({totalFriends})</option>
                <option value="public">Público</option>
              </select>
            </label>
            <button type="submit">Publicar</button>
          </div>
        </form>
      </article>

      <article className="card">
        <div className="tabs">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setScope(tab.value)}
              className={scope === tab.value ? 'tab tab--active' : 'tab'}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <h2>{feedTitle}</h2>

        {loading ? (
          <p>Carregando publicações...</p>
        ) : posts.length === 0 ? (
          <p>Nenhuma publicação por aqui ainda. Seja o primeiro a compartilhar!</p>
        ) : (
          <ul className="list posts">
              {posts.map((post) => {
                const author = users.find((user) => user.id === post.userId);
                return (
                  <li key={post.id} className="list__item list__item--stacked">
                    <div>
                      <strong>{author ? author.name : `@${post.userId}`}</strong>
                      <span>{post.content}</span>
                      <small>
                        {new Date(post.createdAt ?? Date.now()).toLocaleString('pt-BR', {
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}{' '}
                        • {post.visibility === 'public' ? 'Público' : 'Somente amigos'}
                      </small>
                    </div>
                  </li>
                );
              })}
          </ul>
        )}
      </article>
    </section>
  );
}


