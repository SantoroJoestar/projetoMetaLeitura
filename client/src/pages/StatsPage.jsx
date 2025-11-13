import { useMemo, useState } from 'react';
import { useApp } from '../contexts/AppContext.jsx';

export function StatsPage() {
  const {
    currentUser,
    sessions,
    goals,
    friends,
    ranking,
    users,
    addFriend,
    removeFriend,
    friendRequests,
    respondFriendRequest,
    isInitializing,
  } = useApp();
  const [friendToAdd, setFriendToAdd] = useState('');

  const totalMinutes = sessions.reduce((sum, session) => sum + session.durationMinutes, 0);
  const totalPages = sessions.reduce((sum, session) => sum + session.pagesRead, 0);
  const completedGoals = goals.filter((goal) => goal.status === 'completed').length;

  const pendingFriendIds = useMemo(() => {
    const ids = new Set();
    friendRequests?.incoming?.forEach((request) => ids.add(request.senderId));
    friendRequests?.outgoing?.forEach((request) => ids.add(request.receiverId));
    return ids;
  }, [friendRequests]);

  const availableFriends = useMemo(() => {
    return users.filter(
      (user) =>
        user.id !== currentUser.id &&
        !friends.some((friend) => friend.id === user.id) &&
        !pendingFriendIds.has(user.id),
    );
  }, [friends, currentUser.id, users, pendingFriendIds]);

  const bestFriend = ranking
    .filter((item) => item.userId !== currentUser.id)
    .sort((a, b) => b.totalPages - a.totalPages)?.[0] ?? null;

  const handleAddFriend = async (event) => {
    event.preventDefault();
    if (!friendToAdd) return;
    await addFriend(friendToAdd);
    setFriendToAdd('');
  };

  if (isInitializing) {
    return null;
  }

  if (!currentUser) {
    return (
      <section className="page">
        <header className="page__header">
          <h1>Estatísticas</h1>
        </header>
        <p>Carregando informações do leitor...</p>
      </section>
    );
  }

  return (
    <section className="page">
      <section className="page-hero page-hero--soft">
        <div className="page-hero__meta">
          <span className="chip">Acompanhamento</span>
          <h1 className="page-hero__title">Como anda sua jornada</h1>
          <p className="page-hero__subtitle">
            Um panorama leve para você celebrar os avanços e convidar quem também ama virar páginas.
          </p>

          <div className="highlight-pills">
            <div className="highlight-pill">
              <span>Páginas lidas</span>
              <strong>{totalPages}</strong>
              <small>{totalMinutes} minutos registrados</small>
            </div>
            <div className="highlight-pill">
              <span>Metas concluídas</span>
              <strong>{completedGoals}</strong>
              <small>{goals.length - completedGoals} seguem em andamento</small>
            </div>
            <div className="highlight-pill">
              <span>Rede de amigos</span>
              <strong>{friends.length}</strong>
              <small>{friendRequests?.incoming?.length ?? 0} convites aguardando</small>
            </div>
            <div className="highlight-pill">
              <span>Destaque da semana</span>
              <strong>{bestFriend ? bestFriend.name : 'Convide alguém'}</strong>
              <small>
                {bestFriend ? `${bestFriend.totalPages} páginas lidas recentemente` : 'Comece convidando um amigo'}
              </small>
            </div>
          </div>
        </div>

        <div className="page-hero__figure">
          <div className="vision-highlight">
            <span>Dica do dia</span>
            <strong>Compartilhe suas metas</strong>
            <p>
              Ler em boa companhia torna cada capítulo mais especial. Convide alguém para acompanhar seus
              objetivos ou sugerir novos títulos.
            </p>
          </div>
        </div>
      </section>

      <div className="page-stack">
        <section className="page-section">
          <div className="section-heading">
            <div>
              <h2>Gerenciar amigos</h2>
              <p>Convide quem gosta das mesmas histórias ou descubra novos parceiros de leitura.</p>
            </div>
          </div>

          <form className="form form--stacked" onSubmit={handleAddFriend}>
            <div className="form__row">
              <label>
                Adicionar um novo amigo
                <select value={friendToAdd} onChange={(event) => setFriendToAdd(event.target.value)}>
                  <option value="">Selecione alguém da comunidade</option>
                  {availableFriends.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name}
                    </option>
                  ))}
                </select>
              </label>
              <button type="submit" className="button" disabled={!friendToAdd}>
                Adicionar
              </button>
            </div>
          </form>

          {friends.length === 0 ? (
            <p className="muted">Ainda não há amigos adicionados. Envie um convite e comece uma leitura em conjunto.</p>
          ) : (
            <ul className="list">
              {friends.map((friend) => (
                <li key={friend.id} className="list__item">
                  <div>
                    <strong>{friend.name}</strong>
                    <span>{friend.email}</span>
                  </div>
                  <button type="button" className="ghost-button" onClick={() => removeFriend(friend.id)}>
                    Remover
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="page-section">
          <div className="section-heading">
            <div>
              <h2>Convites de amizade</h2>
              <p>Aqui ficam os convites recebidos e enviados recentemente.</p>
            </div>
          </div>

          <div className="grid grid--two-columns">
            <div className="page-section" style={{ padding: '1.2rem 1.4rem' }}>
              <div className="section-heading">
                <h3>Recebidos</h3>
              </div>
              {friendRequests?.incoming?.length ? (
                <ul className="list">
                  {friendRequests.incoming.map((request) => {
                    const user = users.find((candidate) => candidate.id === request.senderId);
                    return (
                      <li key={request.id} className="list__item">
                        <div>
                          <strong>{user?.name ?? 'Leitor desconhecido'}</strong>
                          <span>{user?.email ?? request.senderId}</span>
                        </div>
                        <div className="list__actions">
                          <button
                            type="button"
                            className="button"
                            onClick={() => respondFriendRequest(request.id, 'accept')}
                          >
                            Aceitar
                          </button>
                          <button
                            type="button"
                            className="ghost-button"
                            onClick={() => respondFriendRequest(request.id, 'decline')}
                          >
                            Recusar
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="muted">Nenhum convite pendente no momento.</p>
              )}
            </div>

            <div className="page-section" style={{ padding: '1.2rem 1.4rem' }}>
              <div className="section-heading">
                <h3>Enviados</h3>
              </div>
              {friendRequests?.outgoing?.length ? (
                <ul className="list">
                  {friendRequests.outgoing.map((request) => {
                    const user = users.find((candidate) => candidate.id === request.receiverId);
                    return (
                      <li key={request.id} className="list__item">
                        <div>
                          <strong>{user?.name ?? 'Leitor desconhecido'}</strong>
                          <span>{user?.email ?? request.receiverId}</span>
                        </div>
                        <span className="tag">Aguardando resposta</span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="muted">Você não enviou convites recentemente.</p>
              )}
            </div>
          </div>
        </section>

        <section className="page-section">
          <div className="section-heading">
            <div>
              <h2>Ranking entre amigos</h2>
              <p>Veja quem tem lido mais e inspire-se a virar mais páginas.</p>
            </div>
          </div>

          {ranking.length === 0 ? (
            <p className="muted">Adicione amigos para visualizar o ranking de produtividade.</p>
          ) : (
            <div className="ranking">
              <div className="ranking__head">
                <span>#</span>
                <span>Leitor</span>
                <span>Páginas</span>
                <span>Minutos</span>
              </div>
              <ul className="ranking__body">
                {ranking.map((item, index) => (
                  <li
                    key={item.userId}
                    className={`ranking__row ${item.userId === currentUser.id ? 'ranking__row--me' : ''}`}
                  >
                    <span>{index + 1}</span>
                    <span>{item.name}</span>
                    <span>{item.totalPages}</span>
                    <span>{item.totalMinutes}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>
    </section>
  );
}

