import { useState } from 'react';
import { useApp } from '../contexts/AppContext.jsx';
import { goalTypeOptions } from '../constants/options.js';

const initialGoalForm = {
  type: goalTypeOptions[0].value,
  targetValue: '',
};

export function GoalsPage() {
  const { currentUser, goals, createGoal, isInitializing } = useApp();
  const [form, setForm] = useState(initialGoalForm);

  if (isInitializing) {
    return null;
  }

  if (!currentUser) {
    return (
      <section className="page">
        <header className="page__header">
          <h1>Metas</h1>
        </header>
        <p>Carregando informações do leitor...</p>
      </section>
    );
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((state) => ({ ...state, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    await createGoal({
      type: form.type,
      targetValue: Number(form.targetValue),
    });
    setForm(initialGoalForm);
  };

  return (
    <section className="page">
      <header className="page__header">
        <h1>Metas</h1>
        <p>Defina objetivos personalizados para manter o foco na leitura.</p>
      </header>

      <div className="grid">
        <article className="card">
          <h2>Criar meta</h2>
          <form className="form" onSubmit={handleSubmit}>
            <label>
              Tipo de meta
              <select name="type" value={form.type} onChange={handleChange}>
                {goalTypeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Valor alvo
              <input
                type="number"
                min="1"
                name="targetValue"
                value={form.targetValue}
                onChange={handleChange}
                required
              />
            </label>

            <button type="submit">Registrar meta</button>
          </form>
        </article>

        <article className="card">
          <h2>Metas em andamento</h2>
          {goals.length === 0 ? (
            <p>Nenhuma meta cadastrada ainda.</p>
          ) : (
            <ul className="list">
              {goals.map((goal) => {
                const typeLabel =
                  goalTypeOptions.find((option) => option.value === goal.type)?.label ?? goal.type;
                const progress = Math.min(
                  100,
                  Math.round((goal.progressValue / goal.targetValue) * 100) || 0,
                );

                return (
                  <li key={goal.id} className="list__item">
                    <div>
                      <strong>{typeLabel}</strong>
                      <span>
                        {goal.progressValue} / {goal.targetValue}
                      </span>
                      <small>Status: {goal.status}</small>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-bar__fill" style={{ width: `${progress}%` }} />
                    </div>
                    <small>{progress}%</small>
                  </li>
                );
              })}
            </ul>
          )}
        </article>
      </div>
    </section>
  );
}


