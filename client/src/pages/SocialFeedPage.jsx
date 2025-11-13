import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../contexts/AppContext.jsx';

const tabs = [
  { value: 'friends', label: 'Amigos' },
  { value: 'public', label: 'Público' },
  { value: 'me', label: 'Minhas' },
];

function SpoilerContent({ hidden, onReveal, children }) {
  if (!hidden) {
    return <div className="post__content">{children}</div>;
  }

  return (
    <div className="post__spoiler">
      <div className="post__spoiler-blur">{children}</div>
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
  const [images, setImages] = useState(['']);
  const [containsSpoiler, setContainsSpoiler] = useState(false);
  const [bookId, setBookId] = useState('');
  const [rating, setRating] = useState(0);

  const [expandedComments, setExpandedComments] = useState({});
  const [commentDrafts, setCommentDrafts] = useState({});
  const [revealedSpoilers, setRevealedSpoilers] = useState({});

  const feedStats = useMemo(() => {
    const total = posts.length;
    const withImages = posts.filter((post) => post.images?.length).length;
    const withRatings = posts.filter((post) => typeof post.rating === 'number').length;
    const publicPosts = posts.filter((post) => post.visibility === 'public').length;

    return {
      total,
      withImages,
      withRatings,
      publicPosts,
    };
  }, [posts]);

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

    if (scope === 'friends') {
      setLocalPosts(posts ?? []);
    } else {
      fetchPosts();
    }

    return () => {
      ignore = true;
    };
  }, [scope, posts, listPosts]);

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

  const feedData = scope === 'friends' ? posts : localPosts;

  const handleImageChange = (index, value) => {
    setImages((state) => {
      const next = [...state];
      next[index] = value;
      if (index === state.length - 1 && value) {
        next.push('');
      }
      if (!value && state.length > 1 && index !== state.length - 1) {
        next.splice(index, 1);
      }
      return next;
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    await createPost({
      content,
      images: images.filter(Boolean),
      visibility,
      containsSpoiler,
      bookId: bookId || null,
      rating: bookId ? Number(rating) || null : null,
    });

    setContent('');
    setImages(['']);
    setContainsSpoiler(false);
    setBookId('');
    setRating(0);
    if (scope !== 'friends') {
      await listPosts({ scope });
    }
  };

  const handleToggleLike = async (postId) => {
    await togglePostLike(postId, { scope });
    if (scope !== 'friends') {
      await listPosts({ scope });
    }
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

  return (
    <section className="page">
      <section className="page-hero page-hero--soft">
        <div className="page-hero__meta">
          <span className="chip">Comunidade</span>
          <h1 className="page-hero__title">Publicações & resenhas</h1>
          <p className="page-hero__subtitle">
            Compartilhe trechos, fotos e opiniões sobre suas leituras. Este é o lugar onde a sua estante
            encontra a estante dos amigos.
          </p>

          <div className="highlight-pills">
            <div className="highlight-pill">
              <span>Total de posts</span>
              <strong>{feedStats.total}</strong>
              <small>Incluindo repostagens e registros</small>
            </div>
            <div className="highlight-pill">
              <span>Posts com imagens</span>
              <strong>{feedStats.withImages}</strong>
              <small>Histórias contadas com fotos</small>
            </div>
            <div className="highlight-pill">
              <span>Posts públicos</span>
              <strong>{feedStats.publicPosts}</strong>
              <small>Visíveis para toda a comunidade</small>
            </div>
          </div>
        </div>

        <div className="page-hero__figure">
          <div className="vision-highlight">
            <span>Dica de engajamento</span>
            <strong>Inclua imagens e notas</strong>
            <p>
              Posts com fotos e avaliações geram mais comentários e ajudam novos leitores a descobrir livros
              interessantes.
            </p>
          </div>
        </div>
      </section>

      <div className="page-stack">
        <section className="page-section">
          <div className="section-heading">
            <div>
              <h2>Compartilhe algo novo</h2>
              <p>Conte sobre o que está lendo ou compartilhe aquela frase que ficou na memória.</p>
            </div>
          </div>

          <form className="form form--stacked" onSubmit={handleSubmit}>
            <textarea
              rows={4}
              placeholder="Conte o que está lendo, compartilhe uma reflexão ou um trecho marcante..."
              value={content}
              onChange={(event) => setContent(event.target.value)}
            />

            <div className="form__row">
              <label>
                Livro da biblioteca (opcional)
                <select value={bookId} onChange={(event) => setBookId(event.target.value)}>
                  <option value="">Sem livro vinculado</option>
                  {books.map((book) => (
                    <option key={book.id} value={book.id}>
                      {book.title} — {book.author}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Sua nota
                <input
                  type="number"
                  min="0"
                  max="5"
                  step="0.5"
                  value={rating}
                  onChange={(event) => setRating(event.target.value)}
                  disabled={!bookId}
                />
              </label>
            </div>

            <fieldset className="form__fieldset">
              <legend>Imagens (URLs)</legend>
              {images.map((image, index) => (
                <input
                  key={index}
                  type="url"
                  value={image}
                  onChange={(event) => handleImageChange(index, event.target.value)}
                  placeholder={index === 0 ? 'https://exemplo.com/capa.jpg' : 'Adicionar outra imagem'}
                />
              ))}
            </fieldset>

            <div className="form__row">
              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={containsSpoiler}
                  onChange={(event) => setContainsSpoiler(event.target.checked)}
                />
                Contém spoiler
              </label>

              <label>
                Visibilidade
                <select value={visibility} onChange={(event) => setVisibility(event.target.value)}>
                  <option value="friends">Somente amigos ({friends.length})</option>
                  <option value="public">Público</option>
                </select>
              </label>

              <button type="submit" className="button">
                Publicar
              </button>
            </div>
          </form>
        </section>

        <section className="page-section">
          <div className="section-heading">
            <div>
              <h2>{feedTitle}</h2>
              <p>Veja o que a comunidade está lendo e comentando agora.</p>
            </div>
          </div>

          <div className="tabs">
            {tabs.map((tab) => (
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

          {loading ? (
            <p>Carregando publicações...</p>
          ) : feedData?.length === 0 ? (
            <p>Sem publicações por aqui. Seja a primeira pessoa a compartilhar!</p>
          ) : (
            <ul className="list social-feed">
              {feedData.map((post) => {
                const createdAt = new Date(post.createdAt ?? Date.now());
                const spoilerHidden = post.containsSpoiler && !revealedSpoilers[post.id];
                const commentList = post.comments ?? [];

                return (
                  <li key={post.id} className="list__item list__item--stacked post">
                    <header className="post__header">
                      <div>
                        <strong>{post.author?.name ?? 'Leitor'}</strong>
                        <small>{createdAt.toLocaleString('pt-BR')}</small>
                      </div>
                      <span className="tag">
                        {post.visibility === 'public' ? 'Público' : post.communityId ? 'Comunidade' : 'Amigos'}
                      </span>
                    </header>

                    {post.repostOf && (
                      <div className="post__repost">
                        <span>🔁 Compartilhado de {post.repostOf.author?.name ?? 'Leitor'}</span>
                      </div>
                    )}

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
                          <img key={image} src={image} alt="Imagem da publicação" />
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
                                    className="ghost-button"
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
                              setCommentDrafts((prev) => ({
                                ...prev,
                                [post.id]: event.target.value,
                              }))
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
    </section>
  );
}

