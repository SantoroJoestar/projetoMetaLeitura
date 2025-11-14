import { useMemo, useState } from 'react';
import { useApp } from '../contexts/AppContext.jsx';

export function AchievementsPage() {
  const { currentUser, userBadges, unlockBadge, isInitializing } = useApp();
  const [code, setCode] = useState('');

  const highlights = useMemo(() => userBadges.slice(0, 6), [userBadges]);
  const totalBadges = userBadges.length;

  if (isInitializing) {
    return null;
  }

  if (!currentUser) {
    return (
      <section className="home-dashboard achievements-dashboard">
        <div className="home-dashboard__main">
          <section className="home-card">
            <h2>Carregando informações do leitor...</h2>
          </section>
        </div>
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
    <section className="home-dashboard achievements-dashboard">
      <div className="home-dashboard__main">
        <section className="home-card home-card--hero">
          <header className="home-card__header">
            <div>
              <h2>Suas conquistas</h2>
              <p>
                Emojis colecionáveis que celebram sua jornada. Continue registrando leituras e metas para
                desbloquear novas surpresas.
              </p>
            </div>
          </header>
          <div className="home-subjects">
            <div className="home-subject">
              <strong>{totalBadges}</strong>
              <span>Emojis desbloqueados</span>
            </div>
            <div className="home-subject">
              <strong>{userBadges.length ? 'Continue' : 'Inicie'}</strong>
              <span>Próximo passo</span>
            </div>
          </div>
        </section>

        <section className="home-card">
          <header className="home-card__header">
            <div>
              <h3>Adicionar conquista manualmente</h3>
              <small>Tem um código? Resgate aqui para desbloquear um novo emoji.</small>
            </div>
          </header>
          <form className="form form--stacked achievements-form" onSubmit={handleSubmit}>
            <label>
              Código da badge
              <input
                type="text"
                placeholder="Digite o código recebido"
                value={code}
                onChange={(event) => setCode(event.target.value)}
              />
            </label>
            <button type="submit" className="button" disabled={!code.trim()}>
              Resgatar
            </button>
          </form>
        </section>

        <section className="home-card">
          <header className="home-card__header">
            <div>
              <h3>Badges recentes</h3>
              <small>Emojis literários que celebram suas vitórias mais atuais</small>
            </div>
          </header>

          {userBadges.length === 0 ? (
            <p className="muted">
              Nenhuma conquista desbloqueada ainda. Complete metas e registre sessões para receber seus primeiros emojis!
            </p>
          ) : (
            <div className="achievements-grid">
              {highlights.map((badge) => (
                <div key={badge.id} className="achievement-card">
                  <span>{badge.emoji}</span>
                  <strong>{badge.name}</strong>
                  <small>{badge.description}</small>
                </div>
              ))}
            </div>
          )}

          {totalBadges > highlights.length && (
            <p className="muted">
              Veja todas as conquistas desbloqueadas acessando <strong>Todas as conquistas</strong>.
            </p>
          )}
        </section>
      </div>

      <aside className="home-dashboard__aside">
        <section className="home-aside-card">
          <header className="home-card__header">
            <div>
              <h3>Dicas rápidas</h3>
              <small>Potencialize suas conquistas</small>
            </div>
          </header>
          <ul className="home-aside-list">
            <li>
              <div>
                <strong>Registre sessões regularmente</strong>
                <span>Metas concluídas liberam emojis exclusivos.</span>
              </div>
            </li>
            <li>
              <div>
                <strong>Fique de olho nas notificações</strong>
                <span>Códigos secretos são enviados em eventos especiais.</span>
              </div>
            </li>
          </ul>
        </section>
      </aside>
    </section>
  );
}

