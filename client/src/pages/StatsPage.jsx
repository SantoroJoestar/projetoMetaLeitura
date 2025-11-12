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

  const availableFriends = useMemo(() => {
    return users.filter(
      (user) => user.id !== currentUser.id && !friends.some((friend) => friend.id === user.id),
    );
  }, [friends, currentUser.id, users]);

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

