import { useMemo } from 'react';
import { useApp } from '../contexts/AppContext.jsx';
import { readingMoodOptions } from '../constants/options.js';

export function MoodPage() {
  const { currentUser, recommendations, moodFilter, changeMood, isInitializing } = useApp();

  if (isInitializing) {
    return null;
  }

  if (!currentUser) {
    return (
      <section className="page">
        <header className="page__header">
          <h1>Como está se sentindo?</h1>
        </header>
        <p>Carregando informações do leitor...</p>
      </section>
    );
  }

  const handleChange = (event) => {
    changeMood(event.target.value);
  };

  const selectedMood = readingMoodOptions.find((option) => option.value === moodFilter);
  const moodStats = useMemo(
    () => ({
      totalRecommendations: recommendations.length,
      currentMood: selectedMood?.label ?? '—',
      curatedCount: recommendations.filter((item) => item.source === 'curadoria').length,
    }),
    [recommendations, selectedMood],
  );

  return (
    <section className="page">
      <section className="page-hero page-hero--soft">
        <div className="page-hero__meta">
          <span className="chip">Recomendações</span>
          <h1 className="page-hero__title">Como está se sentindo?</h1>
          <p className="page-hero__subtitle">
            Ajuste seu humor atual e receba indicações automáticas baseadas no que você mais gosta de ler.
          </p>

          <div className="metric-grid">
            <div className="metric-card">
              <span>Humor selecionado</span>
              <strong>{moodStats.currentMood}</strong>
              <small>Personalize suas sugestões</small>
            </div>
            <div className="metric-card">
              <span>Recomendações disponíveis</span>
              <strong>{moodStats.totalRecommendations}</strong>
              <small>Baseadas em seu histórico</small>
            </div>
            <div className="metric-card">
              <span>Curadoria da plataforma</span>
              <strong>{moodStats.curatedCount}</strong>
              <small>Selecionadas especialmente para você</small>
            </div>
          </div>
        </div>

        <div className="page-hero__figure" aria-hidden="true" />
      </section>

      <article className="card">
        <div className="card__header">
          <div>
            <span className="subheading">Selecione seu humor</span>
            <h2>Refine as indicações</h2>
          </div>
        </div>

        <div className="mood-toolbar">
          <label htmlFor="mood-select">
            Humor atual
            <select id="mood-select" value={moodFilter} onChange={handleChange}>
              <option value="">Selecione</option>
              {readingMoodOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <button type="button" className="ghost-button" onClick={() => changeMood('')}>
            Limpar seleção
          </button>
        </div>
      </article>

      <article className="card">
        <div className="card__header">
          <div>
            <span className="subheading">Sugestões para agora</span>
            <h2>Leituras recomendadas</h2>
          </div>
        </div>

        <ul className="list recommendations">
          {recommendations.length === 0 ? (
            <li className="list__item">
              Nenhuma recomendação no momento. Ajuste o humor para descobrir novos livros.
            </li>
          ) : (
            recommendations.map((item, index) => (
              <li key={`${item.title}-${index}`} className="list__item">
                <div>
                  <strong>{item.title}</strong>
                  <span>{item.author}</span>
                </div>
                <small>{item.reason}</small>
                <span className="tag">
                  {item.source === 'curadoria' ? 'Curadoria Meta de Leitura' : 'Sua biblioteca'}
                </span>
              </li>
            ))
          )}
        </ul>
      </article>
    </section>
  );
}

