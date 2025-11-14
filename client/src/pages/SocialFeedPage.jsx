import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../contexts/AppContext.jsx';

const scopeTabs = [
  { value: 'friends', label: 'Amigos' },
  { value: 'public', label: 'Público' },
  { value: 'me', label: 'Minhas publicações' },
];

const genreFilters = [
  { value: 'all', label: 'Todos' },
  { value: 'romance', label: 'Romance' },
  { value: 'ficcao', label: 'Ficção' },
  { value: 'negocios', label: 'Negócios' },
  { value: 'autoajuda', label: 'Autoajuda' },
  { value: 'biografia', label: 'Biografias' },
];

function SpoilerContent({ hidden, onReveal, children }) {
  if (!hidden) {
    return <div className="post__content">{children}</div>;
  }

  return (
    <div className="post__spoiler post__spoiler--hidden">
      <div className="post__spoiler-content">{children}</div>
      <button type="button" className="post__spoiler-button" onClick={onReveal}>
        Mostrar conteúdo com spoiler
      </button>
    </div>
  );
}

export function SocialFeedPage() {
  const {
    currentUser,
    isInitializing,
    friends,
    books,
    posts,
    createPost,
    listPosts,
    togglePostLike,
    addPostComment,
    removePostComment,
  } = useApp();

  const [scope, setScope] = useState('friends');
  const [localPosts, setLocalPosts] = useState([]);
  const [loading, setLoading] = useState(false);

  const [content, setContent] = useState('');
  const [visibility, setVisibility] = useState('friends');
  const [images, setImages] = useState([]);
  const [containsSpoiler, setContainsSpoiler] = useState(false);
  const [bookId, setBookId] = useState('');
  const [rating, setRating] = useState(0);

  const [expandedComments, setExpandedComments] = useState({});
  const [commentDrafts, setCommentDrafts] = useState({});
  const [revealedSpoilers, setRevealedSpoilers] = useState({});
  const [activeGenre, setActiveGenre] = useState('all');

  const feedTitle = useMemo(() => {
    switch (scope) {
      case 'public':
        return 'Feed público';
      case 'me':
        return 'Minhas publicações';
      default:
        return 'Feed de amigos';
    }
  }, [scope]);

  const timelinePosts = scope === 'friends' ? posts : localPosts;

  const genreOptions = useMemo(() => {
    const mapped = new Set(['all']);
    books.forEach((book) => {
      if (book.genre) mapped.add(book.genre.toLowerCase());
    });
    return genreFilters.map((filter) =>
      mapped.has(filter.value) || filter.value === 'all'
        ? filter
        : null,
    ).filter(Boolean);
  }, [books]);

  const recentBooks = useMemo(() => {
    const visible = activeGenre === 'all'
      ? books
      : books.filter((book) => (book.genre ?? '').toLowerCase() === activeGenre);
    return visible.slice(0, 6);
  }, [books, activeGenre]);

  const popularBooks = useMemo(() => {
    return [...books]
      .sort((a, b) => (b.ratingsCount ?? 0) - (a.ratingsCount ?? 0))
      .slice(0, 6);
  }, [books]);

  const newBooks = useMemo(() => {
    if (books.length === 0) return [];
    return [...books].slice(-6).reverse();
  }, [books]);

  const subjectMetrics = useMemo(() => {
    const counts = new Map();
    books.forEach((book) => {
      const key = (book.genre ?? 'Outros').toLowerCase();
      counts.set(key, (counts.get(key) ?? 0) + 1);
    });
    return Array.from(counts.entries())
      .slice(0, 6)
      .map(([genre, count]) => ({ genre, count }));
  }, [books]);

  const authorHighlights = useMemo(() => {
    if (!friends?.length) return [];
    return friends.slice(0, 4).map((friend) => ({
      name: friend.name,
      books: friend.totalBooks ?? friend.favouriteBooks?.length ?? 0,
    }));
  }, [friends]);

  const feedStats = useMemo(() => {
    const total = books.length;
    const inProgress = books.filter((book) => (book.currentPage ?? 0) < (book.totalPages ?? 0)).length;
    const completed = books.filter((book) => book.totalPages && book.currentPage === book.totalPages).length;
    return [
      { label: 'Total de livros', value: total, helper: 'Na sua estante' },
      { label: 'Em leitura', value: inProgress, helper: 'Livros em andamento' },
      { label: 'Concluídos', value: completed, helper: 'Livros finalizados' },
      { label: 'Autores seguidos', value: friends.length, helper: 'Leitores conectados' },
    ];
  }, [books, friends]);

  useEffect(() => {
    let ignore = false;
    async function fetchPosts() {
      try {
        setLoading(true);
        const data = await listPosts({ scope });
        if (!ignore) {
          setLocalPosts(data ?? []);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchPosts();

    return () => {
      ignore = true;
    };
  }, [scope, listPosts]);

  const toBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const handleImageUpload = async (event) => {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;
    const converted = await Promise.all(files.map((file) => toBase64(file)));
    setImages((prev) => [...prev, ...converted].slice(0, 6));
    event.target.value = '';
  };

  const handleRemoveImage = (image) => {
    setImages((prev) => prev.filter((item) => item !== image));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    await createPost({
      content,
      visibility,
      images,
      containsSpoiler,
      bookId: bookId || null,
      rating: bookId ? rating : null,
    });
    setContent('');
    setImages([]);
    setContainsSpoiler(false);
    setBookId('');
    setRating(0);
    await listPosts({ scope });
  };

  const handleToggleLike = async (postId) => {
    await togglePostLike(postId, { scope });
    await listPosts({ scope });
  };

  const handleSubmitComment = async (postId) => {
    const draft = commentDrafts[postId]?.trim();
    if (!draft) return;
    await addPostComment(
      postId,
      {
        content: draft,
      },
      { scope },
    );
    setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
    await listPosts({ scope });
  };

  const handleRemoveComment = async (postId, commentId) => {
    await removePostComment(postId, commentId, { scope });
    await listPosts({ scope });
  };

  if (isInitializing) {
    return null;
  }

  if (!currentUser) {
    return (
      <section className="home-dashboard">
        <div className="home-dashboard__main">
          <section className="home-card">
            <h2>Carregando informações do leitor...</h2>
          </section>
        </div>
      </section>
    );
  }

  return (
    <section className="home-dashboard">
      <div className="home-dashboard__main">
        <section className="home-card home-card--hero">
          <header className="home-card__header">
            <div>
              <h2>Leituras recentes</h2>
              <p>Continue exatamente de onde parou. Filtre por gênero para encontrar o título ideal.</p>
            </div>
            <div className="home-filter">
              {genreOptions.map((filter) => (
                <button
                  key={filter.value}
                  type="button"
                  className={
                    filter.value === activeGenre ? 'chip chip--active' : 'chip chip--ghost'
                  }
                  onClick={() => setActiveGenre(filter.value)}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </header>

          {recentBooks.length === 0 ? (
            <p className="muted">Cadastre livros na biblioteca para liberar recomendações personalizadas.</p>
          ) : (
            <div className="home-scroll">
              {recentBooks.map((book) => (
                <article key={book.id} className="home-book-card">
                  {book.coverUrl ? (
                    <img src={book.coverUrl} alt={`Capa de ${book.title}`} />
                  ) : (
                    <div className="home-book-card__placeholder">📘</div>
                  )}
                  <div className="home-book-card__meta">
                    <strong>{book.title}</strong>
                    <span>{book.author}</span>
                    <small>{book.genre ?? 'Gênero não informado'}</small>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="home-card">
          <header className="home-card__header">
            <div>
              <h3>Assuntos em destaque</h3>
              <small>Livros disponíveis por categoria</small>
            </div>
          </header>
          {subjectMetrics.length === 0 ? (
            <p className="muted">Registre novos livros para visualizar estatísticas por categoria.</p>
          ) : (
            <div className="home-subjects">
              {subjectMetrics.map((item) => (
                <div key={item.genre} className="home-subject">
                  <strong>{item.count}</strong>
                  <span>{item.genre}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="home-card">
          <header className="home-card__header">
            <div>
              <h3>{feedTitle}</h3>
              <small>{timelinePosts?.length ?? 0} publicações ao todo</small>
            </div>
            <div className="tabs">
              {scopeTabs.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  className={`tab-button ${scope === tab.value ? 'tab-button--active' : ''}`}
                  onClick={() => setScope(tab.value)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </header>

          {loading ? (
            <p>Carregando publicações...</p>
          ) : timelinePosts?.length === 0 ? (
            <p className="muted">Nada por aqui ainda. Compartilhe sua primeira atualização!</p>
          ) : (
            <ul className="home-feed">
              {timelinePosts.map((post) => {
                const createdAt = new Date(post.createdAt ?? Date.now());
                const spoilerHidden = post.containsSpoiler && !revealedSpoilers[post.id];
                const commentList = post.comments ?? [];

                return (
                  <li key={post.id} className="home-feed__item">
                    <header className="post__header">
                      <div>
                        <strong>{post.author?.name ?? 'Leitor'}</strong>
                        <small>{createdAt.toLocaleString('pt-BR')}</small>
                      </div>
                      <span className="tag">
                        {post.visibility === 'public' ? 'Público' : post.communityId ? 'Comunidade' : 'Amigos'}
                      </span>
                    </header>

                    <SpoilerContent
                      hidden={spoilerHidden}
                      onReveal={() =>
                        setRevealedSpoilers((prev) => ({
                          ...prev,
                          [post.id]: true,
                        }))
                      }
                    >
                      {post.content?.length ? <p>{post.content}</p> : null}
                    </SpoilerContent>

                    {post.images?.length ? (
                      <div className="post__images">
                        {post.images.map((image) => (
                          <img key={image} src={image} alt="Imagem da publicação" loading="lazy" />
                        ))}
                      </div>
                    ) : null}

                    {post.rating !== null && (
                      <div className="post__rating" aria-label={`Nota ${post.rating} de 5`}>
                        <span>Nota: {post.rating.toFixed(1)} / 5</span>
                      </div>
                    )}

                    <footer className="post__footer">
                      <button type="button" onClick={() => handleToggleLike(post.id)}>
                        {post.likedByCurrentUser ? '❤️' : '🤍'} {post.likesCount ?? 0}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedComments((prev) => ({
                            ...prev,
                            [post.id]: !prev[post.id],
                          }))
                        }
                      >
                        💬 {post.commentsCount ?? commentList.length}
                      </button>
                    </footer>

                    {expandedComments[post.id] && (
                      <div className="post__comments">
                        {commentList.length === 0 ? (
                          <p className="post__comments-empty">Seja a primeira pessoa a comentar!</p>
                        ) : (
                          <ul>
                            {commentList.map((comment) => (
                              <li key={comment.id} className="post__comment">
                                <div>
                                  <strong>{comment.author?.name ?? 'Leitor'}</strong>
                                  <p>{comment.content}</p>
                                  {comment.containsSpoiler && <span className="tag">Spoiler</span>}
                                </div>
                                {(comment.userId === currentUser.id || post.userId === currentUser.id) && (
                                  <button
                                    type="button"
                                    className="button--ghost"
                                    onClick={() => handleRemoveComment(post.id, comment.id)}
                                  >
                                    Remover
                                  </button>
                                )}
                              </li>
                            ))}
                          </ul>
                        )}

                        <form
                          className="post__comment-form"
                          onSubmit={(event) => {
                            event.preventDefault();
                            handleSubmitComment(post.id);
                          }}
                        >
                          <input
                            type="text"
                            value={commentDrafts[post.id] ?? ''}
                            onChange={(event) =>
                              setCommentDrafts((prev) => ({ ...prev, [post.id]: event.target.value }))
                            }
                            placeholder="Escreva um comentário..."
                          />
                          <button type="submit">Enviar</button>
                        </form>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <aside className="home-dashboard__aside">
        <section className="home-aside-card">
          <header className="home-card__header">
            <div>
              <h3>Livros populares</h3>
              <small>Títulos mais avaliados</small>
            </div>
            <button type="button" className="ghost-button ghost-button--tiny">
              Ver todos
            </button>
          </header>

          {popularBooks.length === 0 ? (
            <p className="muted">Ainda não há livros populares na base.</p>
          ) : (
            <ul className="home-aside-list">
              {popularBooks.map((book) => (
                <li key={book.id}>
                  <div>
                    <strong>{book.title}</strong>
                    <span>{book.author}</span>
                  </div>
                  <small>{book.ratingsCount ?? 0} avaliações</small>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="home-aside-card">
          <header className="home-card__header">
            <div>
              <h3>Estatísticas rápidas</h3>
              <small>Seu panorama atual</small>
            </div>
          </header>
          <ul className="home-aside-metrics">
            {feedStats.map((item) => (
              <li key={item.label}>
                <strong>{item.value}</strong>
                <span>{item.label}</span>
                <small>{item.helper}</small>
              </li>
            ))}
          </ul>
        </section>

        <section className="home-aside-card">
          <header className="home-card__header">
            <div>
              <h3>Escritores e autores</h3>
              <small>Quem inspira sua estante</small>
            </div>
            <button type="button" className="ghost-button ghost-button--tiny">
              Ver todos
            </button>
          </header>

          {authorHighlights.length === 0 ? (
            <p className="muted">Convide amigos para acompanhar leituras em conjunto.</p>
          ) : (
            <ul className="home-aside-list">
              {authorHighlights.map((author) => (
                <li key={author.name}>
                  <div>
                    <strong>{author.name}</strong>
                    <span>{author.books} livros</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="home-aside-card">
          <header className="home-card__header">
            <div>
              <h3>Novos livros</h3>
              <small>Suas últimas adições</small>
            </div>
          </header>
          {newBooks.length === 0 ? (
            <p className="muted">Inclua novos livros para acompanhar lançamentos pessoais.</p>
          ) : (
            <div className="home-scroll home-scroll--vertical">
              {newBooks.map((book) => (
                <article key={book.id} className="home-book-card home-book-card--compact">
                  {book.coverUrl ? (
                    <img src={book.coverUrl} alt={`Capa de ${book.title}`} />
                  ) : (
                    <div className="home-book-card__placeholder">📘</div>
                  )}
                  <div className="home-book-card__meta">
                    <strong>{book.title}</strong>
                    <span>{book.author}</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </aside>
    </section>
  );
}

