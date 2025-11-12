import { useApp } from '../contexts/AppContext.jsx';

export function ProfilePage() {
  const { currentUser, books, goals, sessions, userBadges, friends, isInitializing } = useApp();

  if (isInitializing) {
    return null;
  }

  if (!currentUser) {
    return (
      <section className="page">
        <header className="page__header">
          <h1>Perfil</h1>
        </header>
        <p>Carregando informações do leitor...</p>
      </section>
    );
  }

  const preferredGenres = currentUser.preferredGenres?.length
    ? currentUser.preferredGenres.join(', ')
    : 'Não informado';

  return (
    <section className="page">
      <header className="page__header">
        <h1>Perfil</h1>
        <p>Informações principais sobre o leitor ativo.</p>
      </header>

      <div className="grid">
        <article className="card">
          <h2>Dados pessoais</h2>
          <ul className="info-list">
            <li>
              <strong>Nome:</strong> {currentUser.name}
            </li>
            <li>
              <strong>E-mail:</strong> {currentUser.email}
            </li>
            <li>
              <strong>Gêneros preferidos:</strong> {preferredGenres}
            </li>
            <li>
              <strong>Metas padrão:</strong>{' '}
              {currentUser.readingPreferences?.dailyMinutesTarget
                ? `${currentUser.readingPreferences.dailyMinutesTarget} minutos diários`
                : 'Não definido'}
            </li>
          </ul>
        </article>

        <article className="card">
          <h2>Resumo</h2>
          <ul className="stats-list">
            <li>
              <span>Livros cadastrados</span>
              <strong>{books.length}</strong>
            </li>
            <li>
              <span>Metas ativas</span>
              <strong>{goals.length}</strong>
            </li>
            <li>
              <span>Sessões registradas</span>
              <strong>{sessions.length}</strong>
            </li>
            <li>
              <span>Badges desbloqueadas</span>
              <strong>{userBadges.length}</strong>
            </li>
            <li>
              <span>Amigos</span>
              <strong>{friends.length}</strong>
            </li>
          </ul>
        </article>
      </div>
    </section>
  );
}


