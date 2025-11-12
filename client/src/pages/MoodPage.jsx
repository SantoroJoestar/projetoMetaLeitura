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

  return (
    <section className="page">
      <header className="page__header">
        <h1>Como está se sentindo?</h1>
        <p>Selecione seu humor atual e receba sugestões adequadas.</p>
      </header>

      <div className="form-inline">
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
        <button type="button" onClick={() => changeMood('')}>
          Limpar
        </button>
      </div>

      <ul className="list recommendations">
        {recommendations.length === 0 ? (
          <li className="list__item">Nenhuma recomendação no momento.</li>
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
    </section>
  );
}

