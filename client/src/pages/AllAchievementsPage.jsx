import { useApp } from '../contexts/AppContext.jsx';

export function AllAchievementsPage() {
  const { badges, isInitializing } = useApp();

  if (isInitializing) {
    return null;
  }

  return (
    <section className="page">
      <header className="page__header">
        <h1>Todas as conquistas</h1>
        <p>Conheça todas as badges disponíveis e descubra como desbloquear cada emoji.</p>
      </header>

      <ul className="list badges">
        {badges.map((badge) => (
          <li key={badge.id} className="list__item badge">
            <div>
              <strong>{badge.name}</strong>
              <span>{badge.description}</span>
            </div>
            <small>{badge.points} pts</small>
          </li>
        ))}
      </ul>
    </section>
  );
}


