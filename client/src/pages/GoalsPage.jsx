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
      <section className="home-dashboard goals-dashboard">
        <div className="home-dashboard__main">
          <section className="home-card">
            <h2>Carregando informações do leitor...</h2>
          </section>
        </div>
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
    <section className="home-dashboard goals-dashboard">
      <div className="home-dashboard__main">
        <section className="home-card home-card--hero">
          <header className="home-card__header">
            <div>
              <h2>Metas de leitura</h2>
              <p>
                Personalize objetivos e acompanhe o avanço em minutos, páginas ou livros. Essa é a
                bússola da sua jornada.
              </p>
            </div>
          </header>
          <div className="home-subjects">
            <div className="home-subject">
              <strong>{goalStats.inProgress}</strong>
              <span>Metas ativas</span>
            </div>
            <div className="home-subject">
              <strong>{goalStats.completed}</strong>
              <span>Metas concluídas</span>
            </div>
            <div className="home-subject">
              <strong>{goalStats.averageProgress || 0}%</strong>
              <span>Média de progresso</span>
            </div>
            <div className="home-subject">
              <strong>{goalStats.sessionsCount}</strong>
              <span>Sessões registradas</span>
            </div>
          </div>
          <div className="summary" style={{ marginTop: '1rem' }}>
            <strong>Foco atual</strong>
            <span>
              {goalStats.mostRecent
                ? `${resolveGoalLabel(goalStats.mostRecent)} • ${goalStats.mostRecent.targetValue} ${resolveGoalUnit(goalStats.mostRecent)}`
                : 'Sem metas ativas — crie um novo objetivo para direcionar seus próximos passos.'}
            </span>
          </div>
        </section>

        <section className="home-card">
          <header className="home-card__header">
            <div>
              <h3>Defina seu próximo objetivo</h3>
              <small>Preencha os campos e acompanhe o progresso automaticamente</small>
            </div>
          </header>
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
                Valor alvo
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

            <button type="submit" className="button">
              Registrar meta
            </button>
          </form>
        </section>

        <section className="home-card">
          <header className="home-card__header">
            <div>
              <h3>Metas cadastradas</h3>
              <small>Veja o status e a porcentagem concluída</small>
            </div>
          </header>
          {goals.length === 0 ? (
            <p className="muted">Nenhuma meta cadastrada ainda. Comece adicionando seu primeiro objetivo!</p>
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

      <aside className="home-dashboard__aside">
        <section className="home-aside-card">
          <header className="home-card__header">
            <div>
              <h3>Resumo das metas</h3>
              <small>Panorama geral</small>
            </div>
          </header>
          <ul className="home-aside-metrics">
            <li>
              <strong>{goalStats.total}</strong>
              <span>Total de metas</span>
              <small>Incluindo arquivadas</small>
            </li>
            <li>
              <strong>{goalStats.completed}</strong>
              <span>Metas concluídas</span>
              <small>Celebrate seus marcos</small>
            </li>
            <li>
              <strong>{goalStats.averageProgress || 0}%</strong>
              <span>Média geral</span>
              <small>Baseado nas metas registradas</small>
            </li>
          </ul>
        </section>

        <section className="home-aside-card">
          <header className="home-card__header">
            <div>
              <h3>Dicas rápidas</h3>
              <small>Otimize suas metas de leitura</small>
            </div>
          </header>
          <ul className="home-aside-list">
            <li>
              <div>
                <strong>Divida metas grandes</strong>
                <span>Crie objetivos menores para manter a motivação.</span>
              </div>
            </li>
            <li>
              <div>
                <strong>Use sessões registradas</strong>
                <span>Elas alimentam o progresso automaticamente.</span>
              </div>
            </li>
          </ul>
        </section>
      </aside>
    </section>
  );
}

