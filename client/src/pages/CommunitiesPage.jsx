import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext.jsx';

function CommunityList({
  title,
  subtitle,
  communities,
  actionLabel,
  onAction,
  onNavigate,
  isMemberList = false,
}) {
  return (
    <div className="home-card">
      <header className="home-card__header">
        <div>
          <h3>{title}</h3>
          <small>{subtitle}</small>
        </div>
        <span className="chip chip--ghost">
          {communities.length} comunidade{communities.length === 1 ? '' : 's'}
        </span>
      </header>

      {communities.length === 0 ? (
        <p className="muted">Nenhuma comunidade por aqui.</p>
      ) : (
        <ul className="community-list">
          {communities.map((community) => {
            const isPrivate = community.visibility === 'private';
            const membersCount = community.membersCount ?? community.members?.length ?? 0;

            return (
              <li key={community.id} className="community-list__item">
                <div className="community-list__info">
                  <strong>{community.name}</strong>
                  <span>{community.description || 'Sem descrição adicionada ainda.'}</span>
                  <small>
                    {isPrivate ? 'Privada' : 'Pública'} • {membersCount} membro
                    {membersCount === 1 ? '' : 's'}
                  </small>
                </div>
                <div className="community-list__actions">
                  <button type="button" className="ghost-button ghost-button--tiny" onClick={() => onNavigate?.(community.id)}>
                    Visitar
                  </button>
                  {onAction && (
                    <button
                      type="button"
                      className={isMemberList ? 'ghost-button ghost-button--tiny' : 'button button--tiny'}
                      onClick={() => onAction(community)}
                      disabled={!isMemberList && isPrivate}
                    >
                      {isMemberList ? actionLabel : isPrivate ? 'Privada' : actionLabel}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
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
    communityInvites,
    respondCommunityInvite,
    refreshCommunityInvites,
    searchCommunities,
    setFeedback,
  } = useApp();

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [discoverQuery, setDiscoverQuery] = useState('');
  const [newCommunity, setNewCommunity] = useState({
    name: '',
    description: '',
    coverUrl: '',
    visibility: 'public',
  });

  const navigate = useNavigate();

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
    const handler = setTimeout(() => {
      void searchCommunities(discoverQuery);
    }, 400);
    return () => clearTimeout(handler);
  }, [discoverQuery, searchCommunities]);

  useEffect(() => {
    void refreshCommunityInvites();
  }, [refreshCommunityInvites]);

  if (isInitializing) {
    return null;
  }

  if (!currentUser) {
    return (
      <section className="communities-landing">
        <div className="home-card">
          <h2>Carregando informações...</h2>
        </div>
      </section>
    );
  }

  const handleCreateCommunity = async (event) => {
    event.preventDefault();
    await createCommunity(newCommunity);
    setNewCommunity({ name: '', description: '', coverUrl: '', visibility: 'public' });
    setShowCreateForm(false);
  };

  const handleJoin = async (community) => {
    if (community.visibility === 'private') {
      setFeedback('Essa comunidade é privada. Aceite um convite para participar.');
      return;
    }
    await joinCommunity(community.id);
  };

  const handleLeave = async (community) => {
    await leaveCommunity(community.id);
  };

  const goToCommunity = (id) => {
    navigate(`/comunidades/${id}`);
  };

  return (
    <section className="communities-landing">
      <section className="home-card home-card--hero">
        <header className="home-card__header">
          <div>
            <h2>Comunidades de leitura</h2>
            <p>
              Descubra espaços temáticos, encontre novas leituras e acompanhe conversas em tempo real.
            </p>
          </div>
          <span className="chip chip--ghost">👥 {communityStats.total}</span>
        </header>

        <div className="home-subjects home-subjects--wide">
          <div className="home-subject">
            <strong>{communityStats.mine}</strong>
            <span>Comunidades suas</span>
          </div>
          <div className="home-subject">
            <strong>{communityStats.totalMembers}</strong>
            <span>Leitores conectados</span>
          </div>
          <div className="home-subject">
            <strong>{communityStats.totalPosts}</strong>
            <span>Posts compartilhados</span>
          </div>
        </div>
      </section>

      <section className="home-card">
        <header className="home-card__header">
          <div>
            <h3>Criar comunidade</h3>
            <small>Monte um espaço com a cara do seu clube de leitura</small>
          </div>
          <button type="button" className="ghost-button" onClick={() => setShowCreateForm((prev) => !prev)}>
            {showCreateForm ? 'Fechar formulário' : 'Nova comunidade'}
          </button>
        </header>

        {showCreateForm && (
          <form className="form form--stacked" onSubmit={handleCreateCommunity}>
            <label>
              Nome
              <input
                type="text"
                value={newCommunity.name}
                onChange={(event) => setNewCommunity((prev) => ({ ...prev, name: event.target.value }))}
                required
              />
            </label>
            <label>
              Descrição
              <textarea
                rows={3}
                value={newCommunity.description}
                onChange={(event) => setNewCommunity((prev) => ({ ...prev, description: event.target.value }))}
                placeholder="Qual a proposta do grupo?"
              />
            </label>
            <label>
              Capa (URL opcional)
              <input
                type="url"
                value={newCommunity.coverUrl}
                onChange={(event) => setNewCommunity((prev) => ({ ...prev, coverUrl: event.target.value }))}
                placeholder="https://..."
              />
            </label>
            <label>
              Visibilidade
              <select
                value={newCommunity.visibility}
                onChange={(event) => setNewCommunity((prev) => ({ ...prev, visibility: event.target.value }))}
              >
                <option value="public">Pública</option>
                <option value="private">Privada</option>
              </select>
            </label>
            <button type="submit" className="button">
              Criar comunidade
            </button>
          </form>
        )}
      </section>

      <section className="communities-landing__grid">
        <div className="communities-landing__column">
          <CommunityList
            title="Minhas comunidades"
            subtitle="Acompanhe os grupos que você já participa"
            communities={myCommunities}
            actionLabel="Sair"
            onAction={handleLeave}
            onNavigate={goToCommunity}
            isMemberList
          />

          <div className="community-search">
            <input
              type="search"
              value={discoverQuery}
              onChange={(event) => setDiscoverQuery(event.target.value)}
              placeholder="Buscar comunidades por nome ou tema"
            />
          </div>

          <CommunityList
            title="Descobrir comunidades"
            subtitle="Sugestões da rede para você se conectar"
            communities={communities}
            actionLabel="Participar"
            onAction={handleJoin}
            onNavigate={goToCommunity}
          />
        </div>

        <aside className="communities-landing__aside">
          <section className="home-aside-card">
            <header className="home-card__header">
              <div>
                <h3>Dicas rápidas</h3>
                <small>Transforme sua comunidade em um clube vibrante</small>
              </div>
            </header>
            <ul className="home-aside-list">
              <li>
                <div>
                  <strong>Pins semanais</strong>
                  <span>Fixe um post todo início de semana para guiar as discussões.</span>
                </div>
              </li>
              <li>
                <div>
                  <strong>Sessões coletivas</strong>
                  <span>Combine cronômetro + chat para leituras em tempo real.</span>
                </div>
              </li>
            </ul>
          </section>

          {communityInvites.length > 0 && (
            <section className="home-aside-card">
              <header className="home-card__header">
                <div>
                  <h3>Convites pendentes</h3>
                  <small>Decida em quais comunidades entrar</small>
                </div>
              </header>
              <ul className="community-invite-list">
                {communityInvites.map((invite) => (
                  <li key={invite.id}>
                    <div>
                      <strong>{invite.community?.name ?? 'Comunidade'}</strong>
                      <span>{invite.community?.description || 'Sem descrição'}</span>
                    </div>
                    <div className="community-invite-list__actions">
                      <button
                        type="button"
                        className="button button--tiny"
                        onClick={async () => {
                          await respondCommunityInvite(invite.id, 'accept');
                        }}
                      >
                        Aceitar
                      </button>
                      <button
                        type="button"
                        className="ghost-button ghost-button--tiny"
                        onClick={async () => {
                          await respondCommunityInvite(invite.id, 'decline');
                        }}
                      >
                        Recusar
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </section>
    </section>
  );
}

