import { useMemo, useState } from 'react';
import { useApp } from '../contexts/AppContext.jsx';
import { goalTypeOptions } from '../constants/options.js';

const initialGoalForm = {
  type: goalTypeOptions[0].value,
  targetValue: '',
};

export function GoalsPage() {
  const { currentUser, goals, sessions, createGoal, isInitializing } = useApp();
  const [form, setForm] = useState(initialGoalForm);

  const goalStats = useMemo(() => {
    const total = goals.length;
    const completed = goals.filter((goal) => goal.status === 'completed' || goal.completedAt);
    const inProgress = total - completed.length;
    const averageProgress =
      total === 0
        ? 0
        : Math.round(
            (goals.reduce((sum, goal) => {
              const ratio = goal.targetValue
                ? (goal.progressValue ?? 0) / goal.targetValue
                : goal.progressValue ?? 0;
              return sum + Math.min(1, Math.max(0, ratio));
            }, 0) /
              total) *
              100,
          );

    const mostRecent = goals.find((goal) => goal.status !== 'completed') ?? goals[0] ?? null;

    return {
      total,
      completed: completed.length,
      inProgress,
      averageProgress,
      mostRecent,
      sessionsCount: sessions.length,
    };
  }, [goals, sessions]);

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

  const resolveGoalLabel = (goal) =>
    goalTypeOptions.find((option) => option.value === goal.type)?.label ?? goal.type;

  const resolveGoalUnit = (goal) => {
    if (goal.type === 'pages') return 'páginas';
    if (goal.type === 'books') return 'livros';
    return 'minutos';
  };

  return (
    <section className="page">
      <section className="page-hero page-hero--soft">
        <div className="page-hero__meta">
          <span className="chip">Planejamento</span>
          <h1 className="page-hero__title">Metas de leitura</h1>
          <p className="page-hero__subtitle">
            Escolha pequenos marcos, celebre cada avanço e mantenha a leitura como um hábito acolhedor,
            sem pressa.
          </p>

          <div className="highlight-pills">
            <div className="highlight-pill">
              <span>Metas ativas</span>
              <strong>{goalStats.inProgress}</strong>
              <small>{goalStats.completed} concluídas</small>
            </div>
            <div className="highlight-pill">
              <span>Meta mais recente</span>
              <strong>
                {goalStats.mostRecent
                  ? resolveGoalLabel(goalStats.mostRecent)
                  : 'Comece definindo um foco'}
              </strong>
              <small>
                {goalStats.mostRecent
                  ? `${goalStats.mostRecent.targetValue} ${resolveGoalUnit(goalStats.mostRecent)}`
                  : 'Escolha um objetivo simples para começar'}
              </small>
            </div>
            <div className="highlight-pill">
              <span>Sessões registradas</span>
              <strong>{goalStats.sessionsCount}</strong>
              <small>Momentos que alimentam suas metas</small>
            </div>
          </div>
        </div>

        <div className="page-hero__figure">
          <div className="vision-highlight">
            <span>Foco atual</span>
            {goalStats.mostRecent ? (
              <>
                <strong>{resolveGoalLabel(goalStats.mostRecent)}</strong>
                <p>
                  Você reservou {goalStats.mostRecent.targetValue} {resolveGoalUnit(goalStats.mostRecent)}{' '}
                  para cumprir. Mantenha o ritmo para desbloquear novas conquistas!
                </p>
              </>
            ) : (
              <>
                <strong>Sem metas ativas</strong>
                <p>Crie uma nova meta para direcionar seus próximos passos de leitura.</p>
              </>
            )}
          </div>
        </div>
      </section>

      <div className="page-stack">
        <section className="page-section">
          <div className="section-heading">
            <div>
              <h2>Crie uma nova meta</h2>
              <p>Escolha o tipo que deseja acompanhar e defina um valor confortável.</p>
            </div>
          </div>

          <form className="form form--stacked" onSubmit={handleSubmit}>
            <div className="form__row">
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
                Valor desejado
                <input
                  type="number"
                  min="1"
                  name="targetValue"
                  value={form.targetValue}
                  onChange={handleChange}
                  required
                  placeholder="Ex: 12"
                />
              </label>
            </div>

            <div className="form__actions">
              <button type="submit" className="button">
                Registrar meta
              </button>
            </div>
          </form>
        </section>

        <section className="page-section">
          <div className="section-heading">
            <div>
              <h2>Metas cadastradas</h2>
              <p>Visualize seu progresso e ajuste as metas sempre que quiser.</p>
            </div>
          </div>

          {goals.length === 0 ? (
            <p className="muted">
              Nenhum objetivo cadastrado ainda. Comece adicionando algo simples, como ler 10 páginas por dia.
            </p>
          ) : (
            <ul className="list">
              {goals.map((goal) => {
                const progressRatio = goal.targetValue
                  ? Math.min(1, (goal.progressValue ?? 0) / goal.targetValue)
                  : 0;
                const progressPercent = Math.round(progressRatio * 100);

                return (
                  <li key={goal.id} className="list__item list__item--stacked">
                    <div className="goal-card__header">
                      <strong>{resolveGoalLabel(goal)}</strong>
                      <span className="tag">{goal.status === 'completed' ? 'Concluída' : 'Em andamento'}</span>
                    </div>
                    <small>
                      {goal.progressValue ?? 0} / {goal.targetValue} {resolveGoalUnit(goal)}
                    </small>
                    <div className="progress-bar">
                      <div className="progress-bar__fill" style={{ width: `${progressPercent}%` }} />
                    </div>
                    <small className="progress-bar__label">{progressPercent}% concluído</small>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </section>
  );
}

