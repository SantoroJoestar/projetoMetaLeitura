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
      <section className="page">
        <header className="page__header">
          <h1>Estatísticas</h1>
        </header>
        <p>Carregando informações do leitor...</p>
      </section>
    );
  }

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

  const handleAddFriend = async (event) => {
    event.preventDefault();
    if (!friendToAdd) return;
    await addFriend(friendToAdd);
    setFriendToAdd('');
  };

  return (
    <section className="page">
      <header className="page__header">
        <h1>Estatísticas</h1>
        <p>Acompanhe sua evolução e compare seu desempenho com os amigos.</p>
      </header>

      <div className="grid">
        <article className="card">
          <h2>Resumo de leitura</h2>
          <ul className="stats-list">
            <li>
              <span>Páginas lidas</span>
              <strong>{totalPages}</strong>
            </li>
            <li>
              <span>Minutos registrados</span>
              <strong>{totalMinutes}</strong>
            </li>
            <li>
              <span>Metas concluídas</span>
              <strong>{completedGoals}</strong>
            </li>
          </ul>
        </article>

        <article className="card">
          <h2>Amigos</h2>
          <form className="form-inline" onSubmit={handleAddFriend}>
            <select value={friendToAdd} onChange={(event) => setFriendToAdd(event.target.value)}>
              <option value="">Adicionar amigo</option>
              {availableFriends.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
            <button type="submit" disabled={!friendToAdd}>
              Adicionar
            </button>
          </form>

          {friends.length === 0 ? (
            <p>Nenhum amigo cadastrado ainda.</p>
          ) : (
            <ul className="list">
              {friends.map((friend) => (
                <li key={friend.id} className="list__item">
                  <div>
                    <strong>{friend.name}</strong>
                    <span>{friend.email}</span>
                  </div>
                  <button type="button" onClick={() => removeFriend(friend.id)}>
                    Remover
                  </button>
                </li>
              ))}
            </ul>
          )}
        </article>
      </div>

      <article className="card">
        <h2>Convites de amizade</h2>
        <div className="grid grid--two">
          <div>
            <h3>Recebidos</h3>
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
                          onClick={() => respondFriendRequest(request.id, 'accept')}
                        >
                          Aceitar
                        </button>
                        <button
                          type="button"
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
              <p>Nenhum convite pendente.</p>
            )}
          </div>

          <div>
            <h3>Enviados</h3>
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
                      <small>Aguardando resposta</small>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p>Você não enviou convites recentemente.</p>
            )}
          </div>
        </div>
      </article>

      <article className="card">
        <h2>Ranking entre amigos</h2>
        {ranking.length === 0 ? (
          <p>Adicione amigos para ver o ranking.</p>
        ) : (
          <table className="ranking">
            <thead>
              <tr>
                <th>#</th>
                <th>Leitor</th>
                <th>Páginas</th>
                <th>Minutos</th>
              </tr>
            </thead>
            <tbody>
              {ranking.map((item, index) => (
                <tr key={item.userId} className={item.userId === currentUser.id ? 'ranking__me' : ''}>
                  <td>{index + 1}</td>
                  <td>{item.name}</td>
                  <td>{item.totalPages}</td>
                  <td>{item.totalMinutes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </article>
    </section>
  );
}

