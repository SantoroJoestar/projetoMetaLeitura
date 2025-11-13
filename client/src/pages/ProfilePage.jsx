import { useMemo } from 'react';
import { useApp } from '../contexts/AppContext.jsx';

function formatMinutes(totalMinutes) {
  if (!totalMinutes) return '0h';
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) {
    return `${minutes} min`;
  }
  if (minutes === 0) {
    return `${hours}h`;
  }
  return `${hours}h ${minutes}min`;
}

export function ProfilePage() {
  const { currentUser, books, goals, sessions, userBadges, friends, isInitializing, theme } =
    useApp();

  const stats = useMemo(() => {
    const totalMinutes = sessions.reduce(
      (sum, session) => sum + Number(session.durationMinutes ?? 0),
      0,
    );
    const totalPages = sessions.reduce((sum, session) => sum + Number(session.pagesRead ?? 0), 0);
    const activeGoals = goals.filter((goal) => !goal.completedAt).length;
    const completedGoals = goals.length - activeGoals;

    return {
      totalMinutes,
      totalPages,
      activeGoals,
      completedGoals,
    };
  }, [sessions, goals]);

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

  const firstName = currentUser.name?.split(' ')?.[0] ?? currentUser.name;
  const preferredGenres = currentUser.preferredGenres?.length
    ? currentUser.preferredGenres.join(', ')
    : 'Não informado';
  const dailyTarget = currentUser.readingPreferences?.dailyMinutesTarget ?? null;
  const highlightedBadges = userBadges.slice(0, 3);
  const extraBadges = userBadges.length - highlightedBadges.length;

  return (
    <section className="page">
      <section className="page-hero page-hero--soft">
        <div className="page-hero__meta">
          <span className="chip">Visão geral</span>
          <h1 className="page-hero__title">Olá, {firstName}!</h1>
          <p className="page-hero__subtitle">
            Seu cantinho de leitura está sempre aberto para novas aventuras. Escolha um título,
            acompanhe o ritmo e compartilhe com quem vive histórias como você.
          </p>

          <div className="highlight-pills">
            <div className="highlight-pill">
              <span>Tempo lido</span>
              <strong>{formatMinutes(stats.totalMinutes)}</strong>
              <small>Horas dedicadas às histórias</small>
            </div>
            <div className="highlight-pill">
              <span>Páginas viradas</span>
              <strong>{stats.totalPages}</strong>
              <small>Registradas nas sessões</small>
            </div>
            <div className="highlight-pill">
              <span>Companhia</span>
              <strong>{friends.length}</strong>
              <small>Amigos lendo ao seu lado</small>
            </div>
          </div>
        </div>

        <div className="page-hero__figure">
          <div className="vision-highlight">
            <span>Modo {theme === 'dark' ? 'noturno' : 'diurno'}</span>
            <strong>
              {theme === 'dark' ? 'Boa leitura sob as estrelas ✨' : 'Inspire-se com luz natural ☀️'}
            </strong>
            <p>
              Ajuste o clima perfeito para suas sessões e convide um amigo para ler com você
              mantendo o foco nos objetivos.
            </p>
          </div>
        </div>
      </section>

      <div className="page-stack">
        <section className="page-section">
          <div className="section-heading">
            <div>
              <h2>Seu perfil leitor</h2>
              <p>Informações básicas para manter tudo organizado.</p>
            </div>
          </div>

          <ul className="info-list">
            <li>
              <strong>Nome completo</strong>
              <span>{currentUser.name}</span>
            </li>
            <li>
              <strong>E-mail</strong>
              <span>{currentUser.email}</span>
            </li>
            <li>
              <strong>Gêneros favoritos</strong>
              <span>{preferredGenres}</span>
            </li>
            <li>
              <strong>Meta diária</strong>
              <span>{dailyTarget ? `${dailyTarget} minutos` : 'Defina o tempo que quer ler por dia'}</span>
            </li>
          </ul>
        </section>

        <section className="page-section">
          <div className="section-heading">
            <div>
              <h2>Seu universo de livros</h2>
              <p>Como anda a sua estante digital.</p>
            </div>
          </div>

          <div className="highlight-pills">
            <div className="highlight-pill">
              <span>Livros cadastrados</span>
              <strong>{books.length}</strong>
              <small>Você pode organizar por coleções e humor</small>
            </div>
            <div className="highlight-pill">
              <span>Sessões registradas</span>
              <strong>{sessions.length}</strong>
              <small>Momentos de leitura salvos</small>
            </div>
            <div className="highlight-pill">
              <span>Metas concluídas</span>
              <strong>{stats.completedGoals}</strong>
              <small>{stats.activeGoals} metas seguem em andamento</small>
            </div>
          </div>
        </section>

        <section className="page-section">
          <div className="section-heading">
            <div>
              <h2>Conquistas recentes</h2>
              <p>Emojis literários que celebram suas vitórias.</p>
            </div>
          </div>

          {userBadges.length === 0 ? (
            <p className="muted">
              Nenhuma conquista desbloqueada ainda. Complete metas e registre sessões para receber seus
              primeiros emojis!
            </p>
          ) : (
            <div className="achievements-grid">
              {highlightedBadges.map((badge) => (
                <div key={badge.id} className="achievement-card">
                  <span>{badge.emoji}</span>
                  <strong>{badge.title}</strong>
                  <small>{badge.description}</small>
                </div>
              ))}
            </div>
          )}

          {extraBadges > 0 && (
            <p className="muted">
              +{extraBadges} outras conquistas podem ser visualizadas em <strong>Todas as conquistas</strong>.
            </p>
          )}
        </section>

        <section className="page-section">
          <div className="section-heading">
            <div>
              <h2>Amigos e sessões compartilhadas</h2>
              <p>Convide pessoas queridas para ler com você.</p>
            </div>
          </div>

          {friends.length === 0 ? (
            <p className="muted">
              Envie convites de amizade para acompanhar leituras em conjunto e aparecer no ranking colaborativo.
            </p>
          ) : (
            <ul className="history-list">
              {friends.slice(0, 5).map((friend) => (
                <li key={friend.id}>
                  <strong>{friend.name}</strong>
                  <div>{friend.email}</div>
                </li>
              ))}
            </ul>
          )}

          {sessions.length > 0 && (
            <div className="summary">
              <strong>Últimas sessões</strong>
              <span>
                Você registrou {sessions.slice(0, 3).length} sessões recentemente. Continue acompanhando para
                manter a constância!
              </span>
            </div>
          )}
        </section>
      </div>
    </section>
  );
}



