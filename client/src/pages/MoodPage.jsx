import { useMemo } from 'react';
import { useApp } from '../contexts/AppContext.jsx';
import { readingMoodOptions } from '../constants/options.js';

export function MoodPage() {
  const { currentUser, recommendations, moodFilter, changeMood, isInitializing, books } = useApp();

  if (isInitializing) {
    return null;
  }

  if (!currentUser) {
    return (
      <section className="home-dashboard mood-dashboard">
        <div className="home-dashboard__main">
          <section className="home-card">
            <h2>Carregando informações...</h2>
          </section>
        </div>
      </section>
    );
  }

  const handleChange = (event) => {
    changeMood(event.target.value);
  };

  const selectedMood = readingMoodOptions.find((option) => option.value === moodFilter);
  const fallbackRecommendations = useMemo(() => {
    if (!books.length) return [];

    const sortedByPages = [...books].sort((a, b) => (b.totalPages ?? 0) - (a.totalPages ?? 0));
    const sortedByProgress = [...books]
      .filter((book) => book.totalPages > 0)
      .sort((a, b) => (b.currentPage ?? 0) / b.totalPages - (a.currentPage ?? 0) / a.totalPages);
    const shortReads = [...books]
      .filter((book) => (book.totalPages ?? 0) <= 220)
      .sort((a, b) => (a.totalPages ?? 0) - (b.totalPages ?? 0));
    const highRated = [...books]
      .filter((book) => (book.averageRating ?? 0) >= 4)
      .sort((a, b) => (b.averageRating ?? 0) - (a.averageRating ?? 0));

    const pick = (list) => list.slice(0, 3).map((book) => ({
      id: book.id,
      title: book.title,
      author: book.author,
      coverUrl: book.coverUrl,
      reason: `Uma ótima pedida de ${book.genre ?? 'literatura'} com ${book.totalPages ?? 0} páginas.`,
    }));

    switch (moodFilter) {
      case 'energizado':
        return pick(sortedByPages);
      case 'focado':
        return pick(sortedByProgress);
      case 'cansado':
        return pick(shortReads.length ? shortReads : books);
      case 'distraído':
        return pick(highRated.length ? highRated : books);
      case 'relaxado':
      default: {
        const calmingGenres = books.filter((book) =>
          ['romance', 'fantasia', 'ficção'].includes((book.genre ?? '').toLowerCase()),
        );
        return pick(calmingGenres.length ? calmingGenres : books);
      }
    }
  }, [books, moodFilter]);

  const effectiveRecommendations = useMemo(() => {
    if (recommendations.length) {
      return recommendations.map((item) => ({
        ...item,
        coverUrl: item.coverUrl ?? books.find((book) => book.title === item.title)?.coverUrl ?? null,
      }));
    }
    return fallbackRecommendations;
  }, [recommendations, fallbackRecommendations, books]);

  const moodStats = useMemo(
    () => ({
      totalRecommendations: effectiveRecommendations.length,
      currentMood: selectedMood?.label ?? '—',
      curatedCount: effectiveRecommendations.filter((item) => item.source === 'curadoria').length,
    }),
    [effectiveRecommendations, selectedMood],
  );

  return (
    <section className="home-dashboard mood-dashboard">
      <div className="home-dashboard__main">
        <section className="home-card home-card--hero">
          <header className="home-card__header">
            <div>
              <h2>Como está se sentindo?</h2>
              <p>Ajuste seu humor atual e receba indicações automáticas baseadas no que você mais gosta de ler.</p>
            </div>
          </header>
          <div className="home-subjects">
            <div className="home-subject">
              <strong>{moodStats.currentMood}</strong>
              <span>Humor selecionado</span>
            </div>
            <div className="home-subject">
              <strong>{moodStats.totalRecommendations}</strong>
              <span>Recomendações disponíveis</span>
            </div>
            <div className="home-subject">
              <strong>{moodStats.curatedCount}</strong>
              <span>Curadoria da plataforma</span>
            </div>
          </div>
        </section>

        <section className="home-card">
          <header className="home-card__header">
            <div>
              <h3>Selecione seu humor</h3>
              <small>Refine as indicações conforme seu estado atual</small>
            </div>
          </header>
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
        </section>

        <section className="home-card">
          <header className="home-card__header">
            <div>
              <h3>Sugestões para agora</h3>
              <small>Leituras recomendadas para o humor atual</small>
            </div>
          </header>

          <ul className="list recommendations">
            {effectiveRecommendations.length === 0 ? (
              <li className="list__item">
                Nenhuma recomendação no momento. Ajuste o humor para descobrir novos livros.
              </li>
            ) : (
              effectiveRecommendations.map((item, index) => (
                <li key={`${item.title}-${index}`} className="list__item mood-recommendation">
                  {item.coverUrl ? (
                    <img src={item.coverUrl} alt={`Capa de ${item.title}`} />
                  ) : (
                    <div className="mood-recommendation__placeholder">📘</div>
                  )}
                  <div className="mood-recommendation__info">
                    <strong>{item.title}</strong>
                    <span>{item.author}</span>
                    <small>{item.reason}</small>
                  </div>
                  <span className="tag">
                    {item.source === 'curadoria' ? 'Curadoria Meta de Leitura' : 'Sua biblioteca'}
                  </span>
                </li>
              ))
            )}
          </ul>
        </section>
      </div>
    </section>
  );
}

