import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../contexts/AppContext.jsx';
import { readingMoodOptions } from '../constants/options.js';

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
  const {
    currentUser,
    books,
    goals,
    sessions,
    userBadges,
    friends,
    isInitializing,
    theme,
    updateProfile,
    loading,
  } = useApp();
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: '',
    avatarUrl: '',
    preferredGenres: '',
    dailyMinutesTarget: '',
    preferredMood: readingMoodOptions[0].value,
  });

  useEffect(() => {
    if (!currentUser) return;
    setProfileForm({
      name: currentUser.name ?? '',
      avatarUrl: currentUser.avatarUrl ?? '',
      preferredGenres: currentUser.preferredGenres?.join(', ') ?? '',
      dailyMinutesTarget: currentUser.readingPreferences?.dailyMinutesTarget ?? '',
      preferredMood: currentUser.readingPreferences?.preferredMood ?? readingMoodOptions[0].value,
    });
  }, [currentUser]);

  const handleProfileInput = (event) => {
    const { name, value } = event.target;
    setProfileForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleProfileSubmit = async (event) => {
    event.preventDefault();
    const genres = profileForm.preferredGenres
      .split(',')
      .map((genre) => genre.trim())
      .filter(Boolean);

    await updateProfile({
      name: profileForm.name,
      avatarUrl: profileForm.avatarUrl || null,
      preferredGenres: genres,
      readingPreferences: {
        dailyMinutesTarget:
          profileForm.dailyMinutesTarget === '' ? 0 : Number(profileForm.dailyMinutesTarget),
        preferredMood: profileForm.preferredMood,
      },
    });

    setIsEditingProfile(false);
  };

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
      <section className="profile-dashboard">
        <div className="profile-dashboard__main">
          <section className="profile-card">
            <h1>Carregando informações do leitor...</h1>
          </section>
        </div>
      </section>
    );
  }

  const firstName = currentUser.name?.split(' ')?.[0] ?? currentUser.name;
  const preferredGenres = currentUser.preferredGenres?.length
    ? currentUser.preferredGenres.join(', ')
    : 'Não informado';
  const dailyTarget = currentUser.readingPreferences?.dailyMinutesTarget ?? null;
  const highlightedBadges = userBadges.slice(0, 4);
  const extraBadges = userBadges.length - highlightedBadges.length;

  const collectionStats = [
    { label: 'Livros cadastrados', value: books.length },
    { label: 'Sessões registradas', value: sessions.length },
    { label: 'Conquistas', value: userBadges.length },
    { label: 'Metas concluídas', value: stats.completedGoals },
  ];

  return (
    <section className="profile-dashboard">
      <div className="profile-dashboard__main">
        <section className="profile-card profile-card--hero">
          <div className="profile-card__intro">
            <span>Visão geral</span>
            <h1>Olá, {firstName}!</h1>
            <p>
              Aqui você acompanha tempo de leitura, metas em andamento e amigos que caminham com você
              na jornada literária.
            </p>

            <div className="profile-card__stats">
              <div>
                <small>Tempo lido</small>
                <strong>{formatMinutes(stats.totalMinutes)}</strong>
                <span>Total em sessões</span>
              </div>
              <div>
                <small>Páginas lidas</small>
                <strong>{stats.totalPages}</strong>
                <span>Somando todas as sessões</span>
              </div>
              <div>
                <small>Metas em andamento</small>
                <strong>{stats.activeGoals}</strong>
                <span>{stats.completedGoals} concluídas</span>
              </div>
              <div>
                <small>Amigos</small>
                <strong>{friends.length}</strong>
                <span>Compartilhando leituras</span>
              </div>
            </div>
          </div>

          <aside className="profile-card__mode">
            <header>
              <span>Modo {theme === 'dark' ? 'noturno' : 'diurno'}</span>
              <strong>
                {theme === 'dark' ? 'Boa leitura sob as estrelas ✨' : 'Inspire-se com luz natural ☀️'}
              </strong>
            </header>
            <p>
              Ajuste o clima ideal para a sua próxima sessão e convide um amigo para manter o ritmo.
            </p>
          </aside>
        </section>

        <section className="profile-card">
          <header className="profile-card__header">
            <div>
              <h3>Dados do leitor</h3>
              <small>Resumo das informações cadastradas</small>
            </div>
            <button
              type="button"
              className="ghost-button"
              onClick={() => setIsEditingProfile((prev) => !prev)}
            >
              {isEditingProfile ? 'Cancelar' : 'Editar'}
            </button>
          </header>

          {isEditingProfile ? (
            <form className="form form--stacked profile-edit-form" onSubmit={handleProfileSubmit}>
              <label>
                Nome completo
                <input name="name" type="text" value={profileForm.name} onChange={handleProfileInput} required />
              </label>

              <label>
                Avatar (URL)
                <input
                  name="avatarUrl"
                  type="url"
                  value={profileForm.avatarUrl}
                  onChange={handleProfileInput}
                  placeholder="https://..."
                />
              </label>

              <label>
                Gêneros preferidos
                <input
                  name="preferredGenres"
                  type="text"
                  value={profileForm.preferredGenres}
                  onChange={handleProfileInput}
                  placeholder="fantasia, romance, ficção"
                />
              </label>

              <div className="form__row">
                <label>
                  Meta diária (min)
                  <input
                    name="dailyMinutesTarget"
                    type="number"
                    min="0"
                    value={profileForm.dailyMinutesTarget}
                    onChange={handleProfileInput}
                  />
                </label>

                <label>
                  Humor preferido
                  <select name="preferredMood" value={profileForm.preferredMood} onChange={handleProfileInput}>
                    {readingMoodOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="form__actions">
                <button type="submit" className="button" disabled={loading}>
                  {loading ? 'Salvando...' : 'Salvar alterações'}
                </button>
                <button
                  type="button"
                  className="ghost-button"
                  onClick={() => setIsEditingProfile(false)}
                >
                  Fechar
                </button>
              </div>
            </form>
          ) : (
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
                <strong>Gêneros preferidos</strong>
                <span>{preferredGenres}</span>
              </li>
              <li>
                <strong>Meta diária</strong>
                <span>{dailyTarget ? `${dailyTarget} minutos` : 'Não definido'}</span>
              </li>
            </ul>
          )}
        </section>

        <section className="profile-card">
          <header className="profile-card__header">
            <div>
              <h3>Status da coleção</h3>
              <small>Indicadores atualizados automaticamente</small>
            </div>
          </header>
          <div className="profile-collection">
            {collectionStats.map((item) => (
              <div key={item.label} className="profile-collection__item">
                <strong>{item.value}</strong>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <aside className="profile-dashboard__aside">
        <section className="profile-aside-card">
          <header className="profile-card__header">
            <div>
              <h3>Badges recentes</h3>
              <small>Seus feitos celebrados pela comunidade</small>
            </div>
          </header>

          {highlightedBadges.length === 0 ? (
            <p className="muted">
              Nenhuma conquista desbloqueada ainda. Complete metas e registre sessões para receber
              seus primeiros emojis!
            </p>
          ) : (
            <ul className="profile-badges">
              {highlightedBadges.map((badge) => (
                <li key={badge.id}>
                  <span>{badge.emoji}</span>
                  <div>
                    <strong>{badge.title}</strong>
                    <small>{badge.description}</small>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {extraBadges > 0 && (
            <p className="muted">
              +{extraBadges} outras conquistas podem ser visualizadas em <strong>“Todas as conquistas”</strong>.
            </p>
          )}
        </section>

        <section className="profile-aside-card">
          <header className="profile-card__header">
            <div>
              <h3>Rede e atividades</h3>
              <small>Conexões e histórico recente</small>
            </div>
          </header>

          {friends.length === 0 ? (
            <p className="muted">
              Envie convites de amizade para acompanhar leituras em conjunto e aparecer no ranking
              colaborativo.
            </p>
          ) : (
            <ul className="home-aside-list">
              {friends.slice(0, 5).map((friend) => (
                <li key={friend.id}>
                  <div>
                    <strong>{friend.name}</strong>
                    <span>{friend.email}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {sessions.length > 0 && (
            <div className="summary" style={{ marginTop: '1rem' }}>
              <strong>Últimas sessões</strong>
              <span>
                Você registrou {sessions.slice(0, 3).length} sessões recentemente. Continue acompanhando
                para manter a constância!
              </span>
            </div>
          )}
        </section>
      </aside>
    </section>
  );
}



