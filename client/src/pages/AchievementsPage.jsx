import { useState } from 'react';
import { useApp } from '../contexts/AppContext.jsx';

export function AchievementsPage() {
  const { currentUser, userBadges, unlockBadge, isInitializing } = useApp();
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
        <p>Veja os emojis literários que você já desbloqueou e continue acumulando vitórias!</p>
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

      {userBadges.length === 0 ? (
        <p>Você ainda não desbloqueou conquistas. Continue lendo para garantir seus primeiros emojis!</p>
      ) : (
        <ul className="list badges">
          {userBadges.map((badge) => (
            <li key={badge.id} className="list__item badge badge--unlocked">
              <div>
                <strong>{badge.name}</strong>
                <span>{badge.description}</span>
              </div>
              <small>Desbloqueada</small>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

