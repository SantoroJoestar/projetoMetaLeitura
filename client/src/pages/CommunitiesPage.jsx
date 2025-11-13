import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../contexts/AppContext.jsx';

function CommunityList({
  title,
  subtitle,
  communities,
  actionLabel,
  onAction,
  isMember,
  selectedId,
  onSelect,
}) {
  return (
    <section className="page-section">
      <div className="section-heading">
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
        <span className="chip chip--ghost">{communities.length} comunidades</span>
      </div>
      {communities.length === 0 ? (
        <p className="muted">Nenhuma comunidade encontrada.</p>
      ) : (
        <ul className="community-list">
          {communities.map((community) => (
            <li
              key={community.id}
              className={`community-list__item ${
                selectedId === community.id ? 'community-list__item--active' : ''
              }`}
              onClick={() => onSelect?.(community.id)}
            >
              <div className="community-list__info">
                <strong>{community.name}</strong>
                <span>{community.description || 'Sem descrição'}</span>
                {community.isMember ?? isMember ? (
                  <small>Membro</small>
                ) : (
                  community.membersCount && <small>{community.membersCount} membros</small>
                )}
              </div>
              {onAction && (
                <button
                  type="button"
                  className={isMember ? 'ghost-button' : 'button'}
                  onClick={(event) => {
                    event.stopPropagation();
                    onAction(community.id);
                  }}
                >
                  {actionLabel}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function CommunitiesPage() {
  const {
    isInitializing,
    currentUser,
    communities,
    myCommunities,
    communityMembers,
    communityPosts,
    createCommunity,
    joinCommunity,
    leaveCommunity,
    refreshCommunityMembers,
    listPosts,
    createPost,
    togglePostLike,
    addPostComment,
    removePostComment,
  } = useApp();

  const [selectedCommunityId, setSelectedCommunityId] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [newCommunity, setNewCommunity] = useState({
    name: '',
    description: '',
    coverUrl: '',
  });

  const [postForm, setPostForm] = useState({
    content: '',
    containsSpoiler: false,
    images: [''],
  });

  const [commentDrafts, setCommentDrafts] = useState({});
  const [expandedComments, setExpandedComments] = useState({});

  const isMember = useMemo(
    () => myCommunities.some((community) => community.id === selectedCommunityId),
    [myCommunities, selectedCommunityId],
  );

  const members = communityMembers[selectedCommunityId] ?? [];
  const posts = communityPosts[selectedCommunityId] ?? [];

  const communityStats = useMemo(() => {
    const total = communities.length;
    const mine = myCommunities.length;
    const totalMembers = Object.values(communityMembers).reduce(
      (sum, list) => sum + (list?.length ?? 0),
      0,
    );
    const totalPosts = Object.values(communityPosts).reduce(
      (sum, list) => sum + (list?.length ?? 0),
      0,
    );

    return {
      total,
      mine,
      totalMembers,
      totalPosts,
    };
  }, [communities, myCommunities, communityMembers, communityPosts]);

  useEffect(() => {
    if (isInitializing) return;

    if (!selectedCommunityId && myCommunities.length > 0) {
      setSelectedCommunityId(myCommunities[0].id);
    }
  }, [isInitializing, myCommunities, selectedCommunityId]);

  useEffect(() => {
    if (!selectedCommunityId) return;
    listPosts({ scope: 'community', communityId: selectedCommunityId });
    refreshCommunityMembers(selectedCommunityId);
  }, [selectedCommunityId, listPosts, refreshCommunityMembers]);

  if (isInitializing) {
    return null;
  }

  if (!currentUser) {
    return (
      <section className="page">
        <header className="page__header">
          <h1>Comunidades</h1>
        </header>
        <p>Carregando informações...</p>
      </section>
    );
  }

  const handleCreateCommunity = async (event) => {
    event.preventDefault();
    await createCommunity(newCommunity);
    setNewCommunity({ name: '', description: '', coverUrl: '' });
    setShowCreateForm(false);
  };

  const handleJoinLeave = async (communityId, member) => {
    if (member) {
      await leaveCommunity(communityId);
      if (communityId === selectedCommunityId) {
        setSelectedCommunityId('');
      }
    } else {
      await joinCommunity(communityId);
      setSelectedCommunityId(communityId);
    }
  };

  const handleCreatePost = async (event) => {
    event.preventDefault();
    if (!selectedCommunityId) return;

    const payload = {
      communityId: selectedCommunityId,
      content: postForm.content,
      containsSpoiler: postForm.containsSpoiler,
      images: postForm.images.filter(Boolean),
    };

    await createPost(payload);
    setPostForm({ content: '', containsSpoiler: false, images: [''] });
    await listPosts({ scope: 'community', communityId: selectedCommunityId });
  };

  const handleToggleLike = async (postId) => {
    await togglePostLike(postId, { scope: 'community', communityId: selectedCommunityId });
  };

  const handleAddComment = async (postId) => {
    const draft = commentDrafts[postId]?.trim();
    if (!draft) return;
    await addPostComment(
      postId,
      { content: draft },
      { scope: 'community', communityId: selectedCommunityId },
    );
    setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
  };

  const handleRemoveComment = async (postId, commentId) => {
    await removePostComment(
      postId,
      commentId,
      { scope: 'community', communityId: selectedCommunityId },
    );
  };

  return (
    <section className="page">
      <section className="page-hero page-hero--soft">
        <div className="page-hero__meta">
          <span className="chip">Colaboração</span>
          <h1 className="page-hero__title">Comunidades de leitura</h1>
          <p className="page-hero__subtitle">
            Crie espaços privados para compartilhar resenhas, organizar leituras e conversar com quem tem os
            mesmos interesses.
          </p>

          <div className="highlight-pills">
            <div className="highlight-pill">
              <span>Comunidades ativas</span>
              <strong>{communityStats.total}</strong>
              <small>{communityStats.mine} participações suas</small>
            </div>
            <div className="highlight-pill">
              <span>Participantes somados</span>
              <strong>{communityStats.totalMembers}</strong>
              <small>Membros em todos os grupos</small>
            </div>
            <div className="highlight-pill">
              <span>Publicações registradas</span>
              <strong>{communityStats.totalPosts}</strong>
              <small>Discussões acumuladas</small>
            </div>
          </div>
        </div>

        <div className="page-hero__figure">
          <div className="vision-highlight">
            <span>Faça parte</span>
            <strong>Convide seus amigos</strong>
            <p>
              Monte um clube de leitura acolhedor, defina temas semanais e use o chat da comunidade para manter
              todos engajados.
            </p>
          </div>
        </div>
      </section>

      <div className="community-toolbar">
        <button type="button" className="button" onClick={() => setShowCreateForm((prev) => !prev)}>
          {showCreateForm ? 'Cancelar' : 'Criar comunidade'}
        </button>
      </div>

      <div className="page-stack">
        {showCreateForm && (
          <section className="page-section">
            <div className="section-heading">
              <div>
                <h2>Nova comunidade</h2>
                <p>Defina o espaço de leitura e convide outras pessoas.</p>
              </div>
            </div>

            <form className="form form--stacked" onSubmit={handleCreateCommunity}>
              <label>
                Nome
                <input
                  type="text"
                  value={newCommunity.name}
                  onChange={(event) =>
                    setNewCommunity((prev) => ({ ...prev, name: event.target.value }))
                  }
                  required
                />
              </label>
              <label>
                Descrição
                <textarea
                  rows={3}
                  value={newCommunity.description}
                  onChange={(event) =>
                    setNewCommunity((prev) => ({ ...prev, description: event.target.value }))
                  }
                />
              </label>
              <label>
                Capa (URL)
                <input
                  type="url"
                  value={newCommunity.coverUrl}
                  onChange={(event) =>
                    setNewCommunity((prev) => ({ ...prev, coverUrl: event.target.value }))
                  }
                />
              </label>
              <button type="submit" className="button">
                Criar comunidade
              </button>
            </form>
          </section>
        )}

        <CommunityList
          title="Minhas comunidades"
          subtitle="Participações atuais"
          communities={myCommunities}
          actionLabel="Sair"
          isMember
          onAction={(communityId) => handleJoinLeave(communityId, true)}
          selectedId={selectedCommunityId}
          onSelect={setSelectedCommunityId}
        />

        <CommunityList
          title="Descobrir comunidades"
          subtitle="Sugestões para você"
          communities={communities}
          actionLabel="Participar"
          onAction={(communityId) => handleJoinLeave(communityId, false)}
          selectedId={selectedCommunityId}
          onSelect={setSelectedCommunityId}
        />

        {selectedCommunityId && (
          <section className="page-section">
            <div className="section-heading">
              <div>
                <h2>Publicações da comunidade</h2>
                <small>{members.length} participantes</small>
              </div>
            </div>

            {isMember ? (
              <form className="form form--stacked community-post-form" onSubmit={handleCreatePost}>
                <textarea
                  rows={4}
                  placeholder="Compartilhe uma atualização com a comunidade..."
                  value={postForm.content}
                  onChange={(event) =>
                    setPostForm((prev) => ({ ...prev, content: event.target.value }))
                  }
                />
                <label className="checkbox">
                  <input
                    type="checkbox"
                    checked={postForm.containsSpoiler}
                    onChange={(event) =>
                      setPostForm((prev) => ({ ...prev, containsSpoiler: event.target.checked }))
                    }
                  />
                  Contém spoiler
                </label>
                <div className="form__row">
                  <input
                    type="url"
                    placeholder="Adicionar imagem (URL)"
                    value={postForm.images[0]}
                    onChange={(event) =>
                      setPostForm((prev) => ({
                        ...prev,
                        images: [event.target.value],
                      }))
                    }
                  />
                  <button type="submit" className="button">
                    Publicar na comunidade
                  </button>
                </div>
              </form>
            ) : (
              <p className="muted">Participe da comunidade para visualizar e interagir com as publicações.</p>
            )}

            {isMember &&
              (posts.length === 0 ? (
                <p className="muted">Nenhuma publicação ainda. Dê as boas-vindas com o primeiro post!</p>
              ) : (
                <ul className="community-posts">
                  {posts.map((post) => (
                    <li key={post.id} className="community-post">
                      <header className="post__header">
                        <div>
                          <strong>{post.author?.name ?? 'Leitor'}</strong>
                          <small>{new Date(post.createdAt ?? Date.now()).toLocaleString('pt-BR')}</small>
                        </div>
                        <span className="tag">Comunidade</span>
                      </header>
                      {post.content && <p>{post.content}</p>}

                      {post.images?.length ? (
                        <div className="post__images">
                          {post.images.map((image) => (
                            <img key={image} src={image} alt="Imagem da publicação" />
                          ))}
                        </div>
                      ) : null}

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
                          💬 {post.commentsCount ?? post.comments?.length ?? 0}
                        </button>
                      </footer>

                      {expandedComments[post.id] && (
                        <div className="post__comments">
                          {post.comments?.length ? (
                            <ul>
                              {post.comments.map((comment) => (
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
                          ) : (
                            <p className="post__comments-empty">Ainda não há comentários.</p>
                          )}

                          <form
                            className="post__comment-form"
                            onSubmit={(event) => {
                              event.preventDefault();
                              handleAddComment(post.id);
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
                              placeholder="Adicionar comentário"
                              required
                            />
                            <button type="submit">Enviar</button>
                          </form>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              ))}
          </section>
        )}
      </div>
    </section>
  );
}


