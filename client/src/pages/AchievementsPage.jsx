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
      <section className="page-hero page-hero--soft">
        <div className="page-hero__meta">
          <span className="chip">Reconhecimentos</span>
          <h1 className="page-hero__title">Suas conquistas</h1>
          <p className="page-hero__subtitle">
            Emojis colecionáveis que celebram sua jornada. Continue registrando leituras e metas para desbloquear
            novas surpresas.
          </p>

          <div className="highlight-pills">
            <div className="highlight-pill">
              <span>Emojis desbloqueados</span>
              <strong>{totalBadges}</strong>
              <small>Disponíveis na sua coleção</small>
            </div>
            <div className="highlight-pill">
              <span>Próximo passo</span>
              <strong>{userBadges.length ? 'Continue lendo' : 'Desbloqueie o primeiro emoji'}</strong>
              <small>Cada meta concluída rende uma nova conquista</small>
            </div>
          </div>
        </div>

        <div className="page-hero__figure">
          <div className="vision-highlight">
            <span>Dica rápida</span>
            <strong>Resgate com códigos secretos</strong>
            <p>
              Fique atento às notificações e eventos: alguns códigos especiais liberam conquistas exclusivas por tempo
              limitado.
            </p>
          </div>
        </div>
      </section>

      <div className="page-stack">
        <section className="page-section">
          <div className="section-heading">
            <div>
              <h2>Adicionar conquista manualmente</h2>
              <p>Tem um código? Resgate aqui para desbloquear um novo emoji.</p>
            </div>
          </div>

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

        <section className="page-section">
          <div className="section-heading">
            <div>
              <h2>Badges recentes</h2>
              <p>Emojis literários que celebram suas vitórias mais atuais.</p>
            </div>
          </div>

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
    </section>
  );
}

