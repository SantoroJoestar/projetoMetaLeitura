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

  if (isInitializing) {
    return null;
  }

  if (!currentUser) {
    return (
      <section className="home-dashboard stats-dashboard">
        <div className="home-dashboard__main">
          <section className="home-card">
            <h2>Carregando informações...</h2>
          </section>
        </div>
      </section>
    );
  }

  const totalMinutes = sessions.reduce((sum, session) => sum + session.durationMinutes, 0);
  const totalPages = sessions.reduce((sum, session) => sum + session.pagesRead, 0);
  const completedGoals = goals.filter((goal) => goal.status === 'completed').length;

  const stats = useMemo(() => {
    const totalSessions = sessions.length;
    const totalGoals = goals.length;
    const totalFriends = friends.length;
    const totalPendingRequests = friendRequests.incoming.length + friendRequests.outgoing.length;

    return {
      totalSessions,
      totalMinutes,
      totalPages,
      completedGoals,
      totalGoals,
      totalFriends,
      totalPendingRequests,
    };
  }, [sessions, goals, friends, friendRequests, totalMinutes, totalPages, completedGoals]);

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

  const handleAddFriend = async (event) => {
    event.preventDefault();
    if (!friendToAdd) return;
    await addFriend(friendToAdd);
    setFriendToAdd('');
  };

  return (
    <section className="home-dashboard stats-dashboard">
      <div className="home-dashboard__main">
        <section className="home-card home-card--hero">
          <header className="home-card__header">
            <div>
              <h2>Estatísticas de leitura</h2>
              <p>
                Acompanhe sua evolução, compare com amigos e descubra novos padrões na sua jornada
                literária.
              </p>
            </div>
          </header>
          <div className="home-subjects">
            <div className="home-subject">
              <strong>{stats.totalSessions}</strong>
              <span>Sessões registradas</span>
            </div>
            <div className="home-subject">
              <strong>{stats.totalMinutes}</strong>
              <span>Minutos lidos</span>
            </div>
            <div className="home-subject">
              <strong>{stats.totalPages}</strong>
              <span>Páginas lidas</span>
            </div>
            <div className="home-subject">
              <strong>{stats.completedGoals}</strong>
              <span>Metas concluídas</span>
            </div>
          </div>
        </section>

        <section className="home-card">
          <header className="home-card__header">
            <div>
              <h3>Adicionar amigo</h3>
              <small>Procure leitores disponíveis e envie pedidos de amizade</small>
            </div>
          </header>
          <form className="form form--stacked" onSubmit={handleAddFriend}>
            <div className="form__row">
              <label>
                Usuário disponível
                <select value={friendToAdd} onChange={(event) => setFriendToAdd(event.target.value)}>
                  <option value="">Selecione um leitor</option>
                  {availableFriends.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name} — {user.email}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <button type="submit" className="button" disabled={!friendToAdd}>
              Enviar convite
            </button>
          </form>
        </section>

        <section className="home-card">
          <header className="home-card__header">
            <div>
              <h3>Ranking de amigos</h3>
              <small>Compare leituras entre a sua rede</small>
            </div>
          </header>

          {ranking.length === 0 ? (
            <p className="muted">Convide amigos para montar uma disputa saudável de leitura.</p>
          ) : (
            <table className="ranking-table">
              <thead>
                <tr>
                  <th>Posição</th>
                  <th>Leitor</th>
                  <th>Páginas</th>
                  <th>Metas concluídas</th>
                </tr>
              </thead>
              <tbody>
                {ranking.map((entry, index) => (
                  <tr key={entry.userId}>
                    <td>{index + 1}º</td>
                    <td>{entry.user?.name ?? 'Leitor'}</td>
                    <td>{entry.totalPagesRead}</td>
                    <td>{entry.completedGoals}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>

      <aside className="home-dashboard__aside">
        <section className="home-aside-card">
          <header className="home-card__header">
            <div>
              <h3>Solicitações recebidas</h3>
              <small>Convites de amizade pendentes</small>
            </div>
          </header>

          {friendRequests.incoming.length === 0 ? (
            <p className="muted">Nenhuma solicitação recebida.</p>
          ) : (
            <ul className="home-aside-list">
              {friendRequests.incoming.map((request) => (
                <li key={request.id}>
                  <div>
                    <strong>{request.sender?.name ?? 'Leitor'}</strong>
                    <span>{request.sender?.email}</span>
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
                      onClick={() => respondFriendRequest(request.id, 'reject')}
                    >
                      Recusar
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="home-aside-card">
          <header className="home-card__header">
            <div>
              <h3>Solicitações enviadas</h3>
              <small>Convites aguardando resposta</small>
            </div>
          </header>

          {friendRequests.outgoing.length === 0 ? (
            <p className="muted">Sem convites pendentes.</p>
          ) : (
            <ul className="home-aside-list">
              {friendRequests.outgoing.map((request) => (
                <li key={request.id}>
                  <div>
                    <strong>{request.receiver?.name ?? 'Leitor'}</strong>
                    <span>{request.receiver?.email}</span>
                  </div>
                  <button
                    type="button"
                    className="ghost-button"
                    onClick={() => removeFriend(request.receiverId)}
                  >
                    Cancelar
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </aside>
    </section>
  );
}

