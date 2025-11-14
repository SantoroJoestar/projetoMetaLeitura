import { useApp } from '../contexts/AppContext.jsx';

export function AllAchievementsPage() {
  const { badges, isInitializing } = useApp();

  if (isInitializing) {
    return null;
  }

  return (
    <section className="home-dashboard achievements-dashboard">
      <div className="home-dashboard__main">
        <section className="home-card home-card--hero">
          <header className="home-card__header">
            <div>
              <h2>Todas as conquistas</h2>
              <p>
                Conheça cada emoji disponível, seus critérios de desbloqueio e quantos pontos adicionam ao seu perfil.
              </p>
            </div>
          </header>
        </section>

        <section className="home-card">
          <header className="home-card__header">
            <div>
              <h3>Lista de badges</h3>
              <small>Role e descubra quais conquistas deseja desbloquear em seguida</small>
            </div>
            <span className="chip chip--ghost">{badges.length} conquistas disponíveis</span>
          </header>

          <ul className="badge-list">
            {badges.map((badge) => (
              <li key={badge.id} className="badge-card">
                <div className="badge-card__emoji">{badge.emoji}</div>
                <div className="badge-card__info">
                  <strong>{badge.name}</strong>
                  <span>{badge.description}</span>
                </div>
                <div className="badge-card__points">
                  <span>{badge.points} pts</span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </section>
  );
}


