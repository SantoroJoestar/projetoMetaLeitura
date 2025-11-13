import { useApp } from '../contexts/AppContext.jsx';

export function AllAchievementsPage() {
  const { badges, isInitializing } = useApp();

  if (isInitializing) {
    return null;
  }

  return (
    <section className="page">
      <section className="page-hero page-hero--soft">
        <div className="page-hero__meta">
          <span className="chip">Catálogo completo</span>
          <h1 className="page-hero__title">Todas as conquistas</h1>
          <p className="page-hero__subtitle">
            Conheça cada emoji disponível, seus critérios de desbloqueio e quantos pontos adicionam ao seu perfil.
          </p>
        </div>
      </section>

      <div className="page-stack">
        <section className="page-section">
          <div className="section-heading">
            <div>
              <h2>Lista de badges</h2>
              <p>Role pela lista e descubra quais conquistas deseja desbloquear em seguida.</p>
            </div>
            <span className="chip chip--ghost">{badges.length} conquistas disponíveis</span>
          </div>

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


