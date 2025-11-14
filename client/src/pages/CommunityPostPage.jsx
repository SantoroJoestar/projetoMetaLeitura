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
        onClick={() => {
          onReveal?.();
        }}
      >
        Mostrar conteúdo com spoiler
      </button>
    </div>
  );
}

export function CommunityPostPage() {
  const { communityId, postId } = useParams();
  const navigate = useNavigate();
  const {
    getPost,
    togglePostLike,
    addPostComment,
    removePostComment,
    deletePost,
    refreshCommunityMembers,
    communityMembers,
    communities,
    myCommunities,
    currentUser,
    setFeedback,
  } = useApp();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [commentDraft, setCommentDraft] = useState('');
  const [revealedSpoiler, setRevealedSpoiler] = useState(false);

  const community =
    myCommunities.find((item) => item.id === communityId) ??
    communities.find((item) => item.id === communityId) ??
    null;

  const members = communityMembers[communityId] ?? [];
  const membership = useMemo(
    () => members.find((member) => member.userId === currentUser?.id) ?? null,
    [members, currentUser?.id],
  );
  const isMember = Boolean(membership);
  const isOwner = membership?.role === 'owner';
  const isCommunityAdmin = membership?.role === 'admin';
  const isGlobalAdmin = currentUser?.role === 'admin';
  const isPublicCommunity = community?.visibility === 'public';

  const canModerate =
    isGlobalAdmin ||
    isOwner ||
    isCommunityAdmin ||
    post?.userId === currentUser?.id;

  useEffect(() => {
    async function loadPost() {
      try {
        setLoading(true);
        setError(null);
        const [loadedPost] = await Promise.all([
          getPost(postId),
          refreshCommunityMembers(communityId),
        ]);

        if (!loadedPost) {
          setError('Publicação não encontrada.');
          return;
        }

        if (loadedPost.communityId !== communityId) {
          setFeedback('Publicação não pertence a esta comunidade.');
          navigate(`/comunidades/${loadedPost.communityId}`);
          return;
        }

        setPost(loadedPost);
      } catch (err) {
        setError(err?.message ?? 'Não foi possível carregar a publicação.');
      } finally {
        setLoading(false);
      }
    }

    void loadPost();
  }, [communityId, getPost, navigate, postId, refreshCommunityMembers, setFeedback]);

  const handleToggleLike = async () => {
    await togglePostLike(postId, { scope: 'community', communityId });
    const updated = await getPost(postId);
    if (updated) {
      setPost(updated);
    }
  };

  const handleAddComment = async () => {
    const trimmed = commentDraft.trim();
    if (!trimmed) return;

    await addPostComment(
      postId,
      { content: trimmed },
      { scope: 'community', communityId },
    );
    setCommentDraft('');
    const updated = await getPost(postId);
    if (updated) {
      setPost(updated);
    }
  };

  const handleRemoveComment = async (commentId) => {
    await removePostComment(postId, commentId, { scope: 'community', communityId });
    const updated = await getPost(postId);
    if (updated) {
      setPost(updated);
    }
  };

  const handleDeletePost = async () => {
    await deletePost(postId, { scope: 'community', communityId });
    navigate(`/comunidades/${communityId}`);
  };

  if (loading) {
    return (
      <section className="home-dashboard">
        <div className="home-card">
          <p>Carregando publicação...</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="home-dashboard">
        <div className="home-card">
          <Link to={`/comunidades/${communityId}`} className="ghost-button ghost-button--tiny">
            ← Voltar para comunidade
          </Link>
          <p className="muted">{error}</p>
        </div>
      </section>
    );
  }

  if (!post) {
    return null;
  }

  const canComment = isMember || isGlobalAdmin;
  const canView = isMember || isPublicCommunity || isGlobalAdmin;
  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/comunidades/${communityId}/posts/${postId}`
      : '';

  return (
    <section className="community-post-page">
      <div className="home-card home-card--hero">
        <header className="home-card__header">
          <div>
            <Link to={`/comunidades/${communityId}`} className="ghost-button ghost-button--tiny">
              ← Comunidade
            </Link>
            <h2>{community?.name ?? 'Comunidade'}</h2>
            <small>Publicação compartilhada na comunidade</small>
          </div>
        </header>
      </div>

      <div className="community-post-layout">
        <article className="community-post-card">
          <header className="post__header">
            <div>
              <strong>{post.author?.name ?? 'Leitor'}</strong>
              <small>{new Date(post.createdAt ?? Date.now()).toLocaleString('pt-BR')}</small>
            </div>
            <span className="chip chip--ghost">Comunidade</span>
          </header>

          {post.content && (
            <SpoilerBlock hidden={post.containsSpoiler && !revealedSpoiler} onReveal={() => setRevealedSpoiler(true)}>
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

          {post.repostOf ? (
            <div className="post__repost">
              <strong>{post.repostOf.author?.name ?? 'Leitor'}</strong>
              <p>{post.repostOf.content}</p>
            </div>
          ) : null}

          <footer className="post__footer">
            <div className="post__footer-actions">
              <button type="button" onClick={handleToggleLike}>
                {post.likedByCurrentUser ? '❤️' : '🤍'} {post.likesCount ?? 0}
              </button>
              <span>💬 {post.commentsCount ?? 0}</span>
            </div>
            {canModerate && (
              <button type="button" className="ghost-button ghost-button--tiny" onClick={handleDeletePost}>
                Remover post
              </button>
            )}
          </footer>

          {canView ? (
            <div className="post__comments">
              {post.comments?.length ? (
                <ul>
                  {post.comments.map((comment) => {
                    const canRemoveComment =
                      comment.userId === currentUser?.id ||
                      canModerate;

                    return (
                      <li key={comment.id} className="post__comment">
                        <div>
                          <strong>{comment.author?.name ?? 'Leitor'}</strong>
                          <p>{comment.content}</p>
                          {comment.containsSpoiler && <span className="tag">Spoiler</span>}
                        </div>
                        {canRemoveComment && (
                          <button
                            type="button"
                            className="button--ghost"
                            onClick={() => handleRemoveComment(comment.id)}
                          >
                            Remover
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="post__comments-empty">Nenhum comentário ainda.</p>
              )}

              {canComment ? (
                <form
                  className="post__comment-form"
                  onSubmit={(event) => {
                    event.preventDefault();
                    void handleAddComment();
                  }}
                >
                  <input
                    type="text"
                    value={commentDraft}
                    onChange={(event) => setCommentDraft(event.target.value)}
                    placeholder="Adicionar comentário"
                    required
                  />
                  <button type="submit">Enviar</button>
                </form>
              ) : (
                <p className="muted">Entre na comunidade para participar da conversa.</p>
              )}
            </div>
          ) : (
            <p className="muted">Entre na comunidade para visualizar os comentários.</p>
          )}
        </article>

        <aside className="community-post-sidebar">
          <div className="community-about-card">
            <h3>Compartilhar</h3>
            <p>Copie o link desta publicação para enviar aos seus amigos.</p>
            <code className="community-post-share-url">{shareUrl}</code>
          </div>
        </aside>
      </div>
    </section>
  );
}


