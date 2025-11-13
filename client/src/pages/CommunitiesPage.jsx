import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../contexts/AppContext.jsx';

function CommunityList({ title, communities, actionLabel, onAction, isMember, selectedId, onSelect }) {
  return (
    <article className="card">
      <h2>{title}</h2>
      {communities.length === 0 ? (
        <p>Nenhuma comunidade encontrada.</p>
      ) : (
        <ul className="list">
          {communities.map((community) => (
            <li
              key={community.id}
              className={`list__item ${selectedId === community.id ? 'list__item--active' : ''}`}
              onClick={() => onSelect?.(community.id)}
            >
              <div>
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
                  className={isMember ? 'button--danger' : 'button'}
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
    </article>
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
    setPostForm({
      content: '',
      containsSpoiler: false,
      images: [''],
    });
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
      <header className="page__header">
        <div>
          <h1>Comunidades de leitura</h1>
          <p>Crie espaços privados para compartilhar resenhas, organizar leituras e conversar com quem tem os mesmos interesses.</p>
        </div>
        <button type="button" className="button" onClick={() => setShowCreateForm((prev) => !prev)}>
          {showCreateForm ? 'Cancelar' : 'Criar comunidade'}
        </button>
      </header>

      {showCreateForm && (
        <article className="card">
          <h2>Nova comunidade</h2>
          <form className="form" onSubmit={handleCreateCommunity}>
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
        </article>
      )}

      <div className="grid grid--two-columns">
        <CommunityList
          title="Minhas comunidades"
          communities={myCommunities}
          actionLabel="Sair"
          isMember
          onAction={(communityId) => handleJoinLeave(communityId, true)}
          selectedId={selectedCommunityId}
          onSelect={setSelectedCommunityId}
        />

        <CommunityList
          title="Descobrir comunidades"
          communities={communities}
          actionLabel="Participar"
          onAction={(communityId) => handleJoinLeave(communityId, false)}
          selectedId={selectedCommunityId}
          onSelect={setSelectedCommunityId}
        />
      </div>

      {selectedCommunityId && (
        <article className="card">
          <header className="card__header">
            <h2>Publicações da comunidade</h2>
            <small>{members.length} membros</small>
          </header>

          {isMember ? (
            <form className="form form--stacked" onSubmit={handleCreatePost}>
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
            <p className="muted">
              Participe da comunidade para visualizar e interagir com as publicações.
            </p>
          )}

          {isMember && (
            <ul className="list social-feed">
              {posts.length === 0 ? (
                <p className="muted">Nenhuma publicação ainda. Dê as boas-vindas com o primeiro post!</p>
              ) : (
                posts.map((post) => (
                  <li key={post.id} className="list__item list__item--stacked post">
                    <header className="post__header">
                      <div>
                        <strong>{post.author?.name ?? 'Leitor'}</strong>
                        <small>{new Date(post.createdAt).toLocaleString('pt-BR')}</small>
                      </div>
                    </header>
                    {post.content && <p>{post.content}</p>}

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
                ))
              )}
            </ul>
          )}
        </article>
      )}
    </section>
  );
}


