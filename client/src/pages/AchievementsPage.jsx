import { useState } from 'react';
import { useApp } from '../contexts/AppContext.jsx';

export function AchievementsPage() {
  const { currentUser, badges, userBadges, unlockBadge, isInitializing } = useApp();
  const [code, setCode] = useState('');

  if (isInitializing) {
    return null;
  }

  if (!currentUser) {
    return (
      <section className="page">
        <header className="page__header">
          <h1>Conquistas</h1>
        </header>
        <p>Carregando informações do leitor...</p>
      </section>
    );
  }

  const unlockedIds = new Set(userBadges.map((badge) => badge.id));

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!code.trim()) return;
    await unlockBadge(code.trim());
    setCode('');
  };

  return (
    <section className="page">
      <header className="page__header">
        <h1>Conquistas</h1>
        <p>Resgate badges exclusivas e acompanhe seu progresso.</p>
      </header>

      <form className="form-inline" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Código da badge"
          value={code}
          onChange={(event) => setCode(event.target.value)}
        />
        <button type="submit" disabled={!code.trim()}>
          Resgatar
        </button>
      </form>

      <ul className="list badges">
        {badges.map((badge) => {
          const unlocked = unlockedIds.has(badge.id);
          return (
            <li key={badge.id} className={`list__item badge ${unlocked ? 'badge--unlocked' : ''}`}>
              <div>
                <strong>{badge.name}</strong>
                <span>{badge.description}</span>
              </div>
              <small>{unlocked ? 'Desbloqueada' : `${badge.points} pts`}</small>
            </li>
          );
        })}
      </ul>
    </section>
  );
}


