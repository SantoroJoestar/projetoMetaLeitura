import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../contexts/AppContext.jsx';

function SpoilerBlock({ hidden, onReveal, children }) {
  if (!hidden) {
    return <div className="post__content">{children}</div>;
  }

  return (
    <div className="post__spoiler post__spoiler--hidden">
      <div className="post__spoiler-content">{children}</div>
      <button
        type="button"
        className="post__spoiler-button"
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          onReveal?.();
        }}
      >
        Mostrar conteúdo com spoiler
      </button>
    </div>
  );
}

export function CommunityDetailPage() {
  const { communityId } = useParams();
  const navigate = useNavigate();
  const {
    isInitializing,
    currentUser,
    communities,
    myCommunities,
    communityMembers,
    communityPosts,
    friends,
    setFeedback,
    listPosts,
    refreshCommunityMembers,
    joinCommunity,
    leaveCommunity,
    createPost,
    togglePostLike,
    addPostComment,
    removePostComment,
    createCommunityInvite,
    updateCommunity,
    removeCommunityMember,
    updateCommunityMemberRole,
    deletePost,
  } = useApp();

  const [postForm, setPostForm] = useState({
    content: '',
    containsSpoiler: false,
    images: [],
  });
  const [communityForm, setCommunityForm] = useState({
    name: '',
    description: '',
    coverUrl: '',
    visibility: 'public',
  });
  const [commentDrafts, setCommentDrafts] = useState({});
  const [expandedComments, setExpandedComments] = useState({});
  const [revealedSpoilers, setRevealedSpoilers] = useState({});
  const [selectedInvitee, setSelectedInvitee] = useState('');

  const community = useMemo(() => {
    if (!communityId) return null;
    return (
      myCommunities.find((item) => item.id === communityId) ??
      communities.find((item) => item.id === communityId) ??
      null
    );
  }, [communityId, communities, myCommunities]);

  const members = communityMembers[communityId] ?? [];
  const posts = communityPosts[communityId] ?? [];

  const membership = useMemo(
    () => members.find((member) => member.userId === currentUser?.id) ?? null,
    [members, currentUser?.id],
  );
  const ownerMember = useMemo(
    () => members.find((member) => member.role === 'owner') ?? null,
    [members],
  );

  const isMember = Boolean(membership);
  const isOwner = membership?.role === 'owner';
  const isCommunityAdminRole = membership?.role === 'admin';
  const isGlobalAdmin = currentUser?.role === 'admin';
  const canManageCommunity = isGlobalAdmin || isOwner || isCommunityAdminRole;
  const canManageMembers = canManageCommunity;
  const canPromoteMembers = isGlobalAdmin || isOwner;
  const canModerateContent = canManageCommunity || isGlobalAdmin;
  const isPublicCommunity = community?.visibility === 'public';
  const canViewFeed = Boolean(community) && (isMember || isPublicCommunity || isGlobalAdmin);

  const availableInvitees = useMemo(() => {
    const memberIds = new Set(members.map((member) => member.userId));
    return friends.filter((friend) => !memberIds.has(friend.id));
  }, [friends, members]);

  useEffect(() => {
    if (!communityId) return;
    void listPosts({ scope: 'community', communityId });
    void refreshCommunityMembers(communityId);
  }, [communityId, listPosts, refreshCommunityMembers]);

  useEffect(() => {
    setSelectedInvitee('');
  }, [communityId]);

  useEffect(() => {
    if (community) {
      setCommunityForm({
        name: community.name ?? '',
        description: community.description ?? '',
        coverUrl: community.coverUrl ?? '',
        visibility: community.visibility ?? 'public',
      });
    }
  }, [community]);

  useEffect(() => {
    if (isInitializing) {
      return;
    }

    if (!community && communities.length + myCommunities.length > 0) {
      setFeedback('Comunidade não encontrada.');
      navigate('/comunidades', { replace: true });
    }
  }, [community, communities.length, myCommunities.length, isInitializing, navigate, setFeedback]);

  if (isInitializing || (!community && communities.length + myCommunities.length === 0)) {
    return null;
  }

  if (!currentUser || !community) {
    return (
      <section className="community-page">
        <div className="home-card">
          <button type="button" className="ghost-button ghost-button--tiny" onClick={() => navigate('/comunidades')}>
            ← Voltar para comunidades
          </button>
          <h2>Comunidade não disponível</h2>
          <p className="muted">Verifique se você possui acesso ou se o link está correto.</p>
        </div>
      </section>
    );
  }

  const handleJoin = async () => {
    if (community.visibility === 'private') {
      setFeedback('Essa comunidade é privada. Aceite um convite para participar.');
      return;
    }
    await joinCommunity(community.id);
    await refreshCommunityMembers(community.id);
  };

  const handleLeave = async () => {
    await leaveCommunity(community.id);
    await refreshCommunityMembers(community.id);
    navigate('/comunidades');
  };

  const handleUpdateCommunityDetails = async (event) => {
    event.preventDefault();
    await updateCommunity(community.id, communityForm);
  };

  const handleRemoveMember = async (member) => {
    await removeCommunityMember(community.id, member.userId);
  };

  const handleToggleMemberRole = async (member) => {
    const nextRole = member.role === 'admin' ? 'member' : 'admin';
    await updateCommunityMemberRole(community.id, member.userId, nextRole);
  };

  const handleCommunityFieldChange = (event) => {
    const { name, value } = event.target;
    setCommunityForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreatePost = async (event) => {
    event.preventDefault();
    const hasContent = postForm.content.trim().length > 0 || postForm.images.length > 0;
    if (!hasContent) {
      setFeedback('Escreva algo ou adicione uma imagem antes de publicar.');
      return;
    }

    await createPost({
      communityId: community.id,
      content: postForm.content,
      containsSpoiler: postForm.containsSpoiler,
      images: postForm.images,
    });

    setPostForm({
      content: '',
      containsSpoiler: false,
      images: [],
    });
  };

  const handleToggleLike = async (postId) => {
    await togglePostLike(postId, { scope: 'community', communityId: community.id });
  };

  const handleAddComment = async (postId) => {
    const draft = commentDrafts[postId]?.trim();
    if (!draft) return;
    await addPostComment(
      postId,
      { content: draft },
      { scope: 'community', communityId: community.id },
    );
    setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
  };

  const handleRemoveComment = async (postId, commentId) => {
    await removePostComment(postId, commentId, { scope: 'community', communityId: community.id });
  };

  const handleDeletePost = async (postId) => {
    await deletePost(postId, { scope: 'community', communityId: community.id });
  };

  const handleUploadImages = async (filesList) => {
    const files = Array.from(filesList ?? []);
    if (files.length === 0) return;

    const converted = await Promise.all(
      files.map(
        (file) =>
          new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
          }),
      ),
    );

    setPostForm((prev) => ({
      ...prev,
      images: [...prev.images, ...converted].slice(0, 6),
    }));
  };

  return (
    <section className="community-page">
      <header className="community-hero">
        {community.coverUrl ? (
          <div
            className="community-hero__cover"
            style={{ backgroundImage: `url(${community.coverUrl})` }}
            aria-hidden="true"
          />
        ) : null}

        <div className="community-hero__content">
          <button type="button" className="ghost-button ghost-button--tiny" onClick={() => navigate('/comunidades')}>
            ← Comunidades
          </button>
          <h1>{community.name}</h1>
          <p>{community.description || 'Comunidade sem descrição ainda.'}</p>

          <div className="community-hero__meta">
            <span className="chip chip--ghost">{members.length} membro{members.length === 1 ? '' : 's'}</span>
            <span className="chip chip--ghost">
              {posts.length} publicação{posts.length === 1 ? '' : 's'}
            </span>
            <span className="chip chip--ghost">
              {community.visibility === 'private' ? 'Privada' : 'Pública'}
            </span>
          </div>

          <div className="community-hero__actions">
            {isMember ? (
              <button type="button" className="ghost-button" onClick={handleLeave}>
                Sair da comunidade
              </button>
            ) : (
              <button
                type="button"
                className="button"
                onClick={handleJoin}
                disabled={community.visibility === 'private'}
              >
                {community.visibility === 'private' ? 'Privada' : 'Participar'}
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="community-page__grid">
        <aside className="community-page__aside community-page__aside--left">
          <section className="community-about-card">
            <h3>Sobre</h3>
            <p>{community.description || 'Adicione uma descrição para apresentar o foco do grupo.'}</p>
            <ul>
              <li>
                <strong>Fundador:</strong>{' '}
                {ownerMember?.user?.name ?? community.owner?.name ?? 'Membro original não informado'}
              </li>
              <li>
                <strong>Visibilidade:</strong> {community.visibility === 'private' ? 'Privada' : 'Pública'}
              </li>
            </ul>
          </section>

          {canManageCommunity && (
            <section className="community-about-card">
              <h3>Configurações</h3>
              <form className="community-settings-form" onSubmit={handleUpdateCommunityDetails}>
                <label>
                  Nome
                  <input
                    type="text"
                    name="name"
                    value={communityForm.name}
                    onChange={handleCommunityFieldChange}
                    required
                  />
                </label>
                <label>
                  Descrição
                  <textarea
                    name="description"
                    rows={3}
                    value={communityForm.description}
                    onChange={handleCommunityFieldChange}
                  />
                </label>
                <label>
                  Capa (URL)
                  <input
                    type="url"
                    name="coverUrl"
                    value={communityForm.coverUrl}
                    onChange={handleCommunityFieldChange}
                    placeholder="https://..."
                  />
                </label>
                <label>
                  Visibilidade
                  <select
                    name="visibility"
                    value={communityForm.visibility}
                    onChange={handleCommunityFieldChange}
                  >
                    <option value="public">Pública</option>
                    <option value="private">Privada</option>
                  </select>
                </label>
                <button type="submit" className="button button--tiny">
                  Salvar alterações
                </button>
              </form>
            </section>
          )}

          {canManageCommunity && (
            <section className="community-about-card">
              <h3>Convidar amigos</h3>
              <p>Traga leitores que combinam com o perfil da comunidade.</p>
              <label className="community-invite-select">
                <span>Selecione um amigo</span>
                <select value={selectedInvitee} onChange={(event) => setSelectedInvitee(event.target.value)}>
                  <option value="">Escolha um contato</option>
                  {availableInvitees.map((friend) => (
                    <option key={friend.id} value={friend.id}>
                      {friend.name}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                className="button button--tiny"
                onClick={async () => {
                  if (!selectedInvitee) return;
                  await createCommunityInvite(community.id, selectedInvitee);
                  setSelectedInvitee('');
                }}
                disabled={!selectedInvitee}
              >
                Enviar convite
              </button>
              {availableInvitees.length === 0 && (
                <small className="muted">Todos os seus amigos já participam deste espaço.</small>
              )}
            </section>
          )}
        </aside>

        <div className="community-feed">
          {isMember ? (
            <form className="community-feed__composer" onSubmit={handleCreatePost}>
              <textarea
                rows={3}
                placeholder="Compartilhe um insight, uma recomendação ou uma dúvida..."
                value={postForm.content}
                onChange={(event) => setPostForm((prev) => ({ ...prev, content: event.target.value }))}
              />

              <div className="community-feed__composer-actions">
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

                <div className="community-feed__composer-buttons">
                  <label className="post-upload">
                    <span>📎</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={async (event) => {
                        await handleUploadImages(event.target.files);
                        event.target.value = '';
                      }}
                    />
                  </label>
                  <button type="submit" className="button">
                    Publicar
                  </button>
                </div>
              </div>

              {postForm.images.length > 0 && (
                <div className="post-upload-preview">
                  {postForm.images.map((image) => (
                    <div key={image} className="post-upload-preview__item">
                      <img src={image} alt="Pré-visualização" />
                      <button
                        type="button"
                        className="ghost-button ghost-button--tiny"
                        onClick={() =>
                          setPostForm((prev) => ({
                            ...prev,
                            images: prev.images.filter((img) => img !== image),
                          }))
                        }
                      >
                        Remover
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </form>
          ) : (
            <div className="community-feed__locked">
              <strong>Entre para acompanhar o feed</strong>
              <p>Você precisa participar da comunidade para ver as publicações e interagir com os membros.</p>
              <button
                type="button"
                className="button"
                onClick={handleJoin}
                disabled={community.visibility === 'private'}
              >
                {community.visibility === 'private' ? 'Comunidade privada' : 'Participar agora'}
              </button>
            </div>
          )}

          {canViewFeed && (
            <div className="community-feed__timeline">
              {posts.length === 0 ? (
                <p className="community-feed__empty">Ainda não há publicações. Seja o primeiro a compartilhar algo!</p>
              ) : (
                <ul className="community-feed__list">
                  {posts.map((post) => (
                    <li key={post.id} className="community-feed__item">
                      <Link
                        to={`/comunidades/${community.id}/posts/${post.id}`}
                        className="community-feed__item-link"
                      >
                        <header className="post__header">
                          <div>
                            <strong>{post.author?.name ?? 'Leitor'}</strong>
                            <small>{new Date(post.createdAt ?? Date.now()).toLocaleString('pt-BR')}</small>
                          </div>
                          <span className="chip chip--ghost">Comunidade</span>
                        </header>

                        {post.content && (
                          <SpoilerBlock
                            hidden={post.containsSpoiler && !revealedSpoilers[post.id]}
                            onReveal={(event) => {
                              event.preventDefault();
                              setRevealedSpoilers((prev) => ({
                                ...prev,
                                [post.id]: true,
                              }));
                            }}
                          >
                            <p>{post.content}</p>
                          </SpoilerBlock>
                        )}

                        {post.images?.length ? (
                          <div className="post__images">
                            {post.images.map((image) => (
                              <img key={image} src={image} alt="Imagem da publicação" loading="lazy" />
                            ))}
                          </div>
                        ) : null}
                      </Link>

                      <footer className="post__footer">
                        <div className="post__footer-actions">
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
                        </div>
                        {canModerateContent && (
                          <button
                            type="button"
                            className="ghost-button ghost-button--tiny"
                            onClick={() => handleDeletePost(post.id)}
                          >
                            Remover post
                          </button>
                        )}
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
                                  {(comment.userId === currentUser.id ||
                                    post.userId === currentUser.id ||
                                    canModerateContent) && (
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
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <aside className="community-page__aside community-page__aside--right">
          <section className="community-about-card">
            <h3>Membros</h3>
            {members.length === 0 ? (
              <p className="muted">Ainda não há membros cadastrados.</p>
            ) : (
              <ul className="community-members">
                {members.map((member) => {
                  const displayName = member.user?.name ?? 'Leitor';
                  const displayEmail = member.user?.email ?? '';
                  const isSelf = member.userId === currentUser.id;
                  const isOwnerMember = member.role === 'owner';
                  const isAdminMember = member.role === 'admin';
                  const canRemoveThisMember =
                    canManageMembers &&
                    !isOwnerMember &&
                    !isSelf &&
                    (isGlobalAdmin || isOwner || !isAdminMember);
                  const canToggleAdmin =
                    canPromoteMembers && !isOwnerMember && !isSelf;

                  return (
                    <li key={member.id} className="community-member">
                      <div className="community-members__avatar">
                        {displayName?.[0]?.toUpperCase() ?? 'L'}
                      </div>
                      <div className="community-member__info">
                        <strong>{displayName}</strong>
                        <small>{displayEmail}</small>
                        <span className="community-member__role">
                          {member.role === 'owner'
                            ? 'Fundador(a)'
                            : member.role === 'admin'
                            ? 'Admin. comunidade'
                            : 'Membro'}
                        </span>
                      </div>
                      {(canRemoveThisMember || canToggleAdmin) && (
                        <div className="community-member__actions">
                          {canToggleAdmin && (
                            <button
                              type="button"
                              className="ghost-button ghost-button--tiny"
                              onClick={() => handleToggleMemberRole(member)}
                            >
                              {member.role === 'admin' ? 'Revogar admin' : 'Promover a admin'}
                            </button>
                          )}
                          {canRemoveThisMember && (
                            <button
                              type="button"
                              className="ghost-button ghost-button--tiny"
                              onClick={() => handleRemoveMember(member)}
                            >
                              Remover
                            </button>
                          )}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </aside>
      </div>
    </section>
  );
}


