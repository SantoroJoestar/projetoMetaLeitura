import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../contexts/AppContext.jsx';
import { readingMoodOptions } from '../constants/options.js';

const initialSessionForm = {
  bookId: '',
  durationMinutes: '',
  pagesRead: '',
  mood: readingMoodOptions[2].value,
  notes: '',
  pageAfterSession: '',
};

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, '0');
  const seconds = Math.floor(totalSeconds % 60)
    .toString()
    .padStart(2, '0');
  return `${minutes}:${seconds}`;
}

const initialSharedInviteForm = {
  friendId: '',
  bookId: '',
  durationMinutes: '30',
  scheduledAt: '',
};

export function SessionsPage() {
  const {
    currentUser,
    books,
    sessions,
    friends,
    sharedSessionInvites,
    registerSession,
    createSharedSessionInvite,
    respondSharedSessionInvite,
    completeSharedSession,
    isInitializing,
    setFeedback,
  } = useApp();
  const [form, setForm] = useState(initialSessionForm);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [sharedForm, setSharedForm] = useState(initialSharedInviteForm);
  const sharedSessionRemindersRef = useRef(new Map());

  useEffect(() => {
    if (!isTimerRunning) {
      return undefined;
    }

    const interval = setInterval(() => {
      setTimerSeconds((seconds) => seconds + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isTimerRunning]);

  const orderedSessions = useMemo(() => {
    return [...sessions].sort((a, b) => {
      const dateA = new Date(a.startedAt ?? a.createdAt ?? 0).getTime();
      const dateB = new Date(b.startedAt ?? b.createdAt ?? 0).getTime();
      return dateB - dateA;
    });
  }, [sessions]);

  const sessionStats = useMemo(() => {
    const totalSessions = sessions.length;
    const totalMinutes = sessions.reduce((sum, session) => sum + Number(session.durationMinutes ?? 0), 0);
    const totalPages = sessions.reduce((sum, session) => sum + Number(session.pagesRead ?? 0), 0);
    const averagePace =
      totalSessions > 0
        ? `${(totalPages / Math.max(totalMinutes, 1)).toFixed(1)} páginas/min`
        : 'N/A';
    const pendingInvites = sharedSessionInvites.filter((invite) => invite.status === 'pending').length;
    const upcomingInvite = sharedSessionInvites
      .filter((invite) => invite.status === 'accepted' && new Date(invite.scheduledAt) > new Date())
      .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt))[0];

    const moodCounts = sessions.reduce((acc, session) => {
      acc[session.mood] = (acc[session.mood] ?? 0) + 1;
      return acc;
    }, {});
    const favouriteMood = Object.keys(moodCounts).sort((a, b) => moodCounts[b] - moodCounts[a])[0];

    return {
      totalSessions,
      totalMinutes,
      totalPages,
      averagePace,
      pendingInvites,
      upcomingInvite,
      favouriteMood,
    };
  }, [sessions, sharedSessionInvites]);

  if (isInitializing) {
    return null;
  }

  if (!currentUser) {
    return (
      <section className="home-dashboard sessions-dashboard">
        <div className="home-dashboard__main">
          <section className="home-card">
            <h2>Carregando informações...</h2>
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

    const durationFromTimer = timerSeconds > 0 ? Math.max(1, Math.round(timerSeconds / 60)) : 0;
    const durationInput = form.durationMinutes ? Number(form.durationMinutes) : 0;
    const durationMinutes = durationInput > 0 ? durationInput : durationFromTimer;

    if (!durationMinutes) {
      setFeedback('Informe os minutos lidos ou utilize o cronômetro antes de registrar.');
      return;
    }

    await registerSession({
      bookId: form.bookId,
      durationMinutes,
      pagesRead: Number(form.pagesRead) || 0,
      mood: form.mood,
      notes: form.notes,
      pageAfterSession: form.pageAfterSession ? Number(form.pageAfterSession) : undefined,
    });

    setForm(initialSessionForm);
    setTimerSeconds(0);
    setIsTimerRunning(false);
  };

  const startTimer = () => {
    setTimerSeconds(0);
    setIsTimerRunning(true);
  };

  const pauseTimer = () => {
    setIsTimerRunning(false);
  };

  const applyTimerValue = () => {
    const minutes = Math.max(1, Math.round(timerSeconds / 60) || 1);
    setForm((state) => ({ ...state, durationMinutes: String(minutes) }));
  };

  const resetTimer = () => {
    setIsTimerRunning(false);
    setTimerSeconds(0);
  };

  const handleSharedFormChange = (event) => {
    const { name, value } = event.target;
    setSharedForm((state) => ({ ...state, [name]: value }));
  };

  const handleSharedInvite = async (event) => {
    event.preventDefault();

    if (!sharedForm.friendId || !sharedForm.bookId) {
      setFeedback('Selecione um amigo e um livro.');
      return;
    }

    await createSharedSessionInvite({
      participantId: sharedForm.friendId,
      bookId: sharedForm.bookId,
      durationMinutes: Number(sharedForm.durationMinutes),
      scheduledAt: sharedForm.scheduledAt || null,
    });

    setSharedForm(initialSharedInviteForm);
  };

  const handleRespondInvite = async (inviteId, action) => {
    await respondSharedSessionInvite(inviteId, action);
  };

  const handleCompleteInvite = useCallback(
    async (invite) => {
      const pages = Number(
        window.prompt(
          'Quantas páginas foram lidas nesta sessão conjunta?',
          String(Math.round(invite.durationMinutes / 2)),
        ),
      );

      if (Number.isNaN(pages)) {
        return;
      }

      await completeSharedSession(invite.id, {
        pagesRead: pages,
        mood: 'energizado',
        notes: 'Sessão conjunta registrada automaticamente.',
      });
    },
    [completeSharedSession],
  );

  useEffect(() => {
    const reminders = sharedSessionRemindersRef.current;

    // limpa timeouts que não fazem mais sentido
    reminders.forEach((entry, inviteId) => {
      const exists = sharedSessionInvites.some(
        (invite) => invite.id === inviteId && invite.status === 'accepted',
      );
      if (!exists) {
        if (entry?.timeoutId) {
          clearTimeout(entry.timeoutId);
        }
        reminders.delete(inviteId);
      }
    });

    sharedSessionInvites.forEach((invite) => {
      if (invite.status !== 'accepted' || !invite.durationMinutes) {
        return;
      }

      const baseDate = invite.scheduledAt ? new Date(invite.scheduledAt) : new Date();
      if (Number.isNaN(baseDate.getTime())) {
        return;
      }

      const endTime = baseDate.getTime() + invite.durationMinutes * 60 * 1000;
      const now = Date.now();
      const existing = reminders.get(invite.id);

      if (existing?.endTime === endTime) {
        return;
      }

      if (existing?.timeoutId) {
        clearTimeout(existing.timeoutId);
        reminders.delete(invite.id);
      }

      const trigger = () => {
        reminders.delete(invite.id);
        setFeedback(
          `Tempo da sessão conjunta "${invite.book?.title ?? 'Livro'}" chegou ao fim. Registre o progresso!`,
        );
        void handleCompleteInvite(invite);
      };

      if (endTime <= now) {
        reminders.set(invite.id, { endTime, timeoutId: null });
        trigger();
        return;
      }

      const timeoutId = setTimeout(() => {
        trigger();
      }, endTime - now);

      reminders.set(invite.id, { endTime, timeoutId });
    });

    return () => {
      reminders.forEach((entry) => {
        if (entry?.timeoutId) {
          clearTimeout(entry.timeoutId);
        }
      });
      reminders.clear();
    };
  }, [sharedSessionInvites, handleCompleteInvite, setFeedback]);

  return (
    <section className="home-dashboard sessions-dashboard">
      <div className="home-dashboard__main">
        <section className="home-card home-card--hero">
          <header className="home-card__header">
            <div>
              <h2>Sessões de leitura</h2>
              <p>
                Cronometre leituras, convide amigos e acompanhe seu ritmo com o histórico centralizado.
              </p>
            </div>
          </header>
          <div className="home-subjects">
            <div className="home-subject">
              <strong>{sessionStats.totalSessions}</strong>
              <span>Total de sessões</span>
            </div>
            <div className="home-subject">
              <strong>{sessionStats.totalMinutes}</strong>
              <span>Minutos registrados</span>
            </div>
            <div className="home-subject">
              <strong>{sessionStats.totalPages}</strong>
              <span>Páginas lidas</span>
            </div>
            <div className="home-subject">
              <strong>{sessionStats.averagePace}</strong>
              <span>Média de ritmo</span>
            </div>
          </div>
          <div className="summary" style={{ marginTop: '1rem' }}>
            <strong>Próxima sessão</strong>
            <span>
              {sessionStats.upcomingInvite
                ? `Agendada para ${new Date(sessionStats.upcomingInvite.scheduledAt).toLocaleString('pt-BR', {
                    day: '2-digit',
                    month: 'long',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}`
                : `Sem agenda marcada. Convide um amigo ou inicie uma sessão rápida. Seu humor favorito tem sido ${
                    sessionStats.favouriteMood ?? 'equilibrado'
                  }.`}
            </span>
          </div>
        </section>

        <section className="home-card">
          <header className="home-card__header">
            <div>
              <h3>Começar nova leitura</h3>
              <small>Use o temporizador e registre os detalhes principais</small>
            </div>
          </header>
          <form className="form form--stacked" onSubmit={handleSubmit}>
            <label>
              Livro
              <select name="bookId" value={form.bookId} onChange={handleChange} required>
                <option value="">Selecione um livro</option>
                {books.map((book) => (
                  <option key={book.id} value={book.id}>
                    {book.title} — {book.author}
                  </option>
                ))}
              </select>
            </label>

            <div className="session-timer">
              <div className="session-timer__display">{formatTime(timerSeconds)}</div>
              <div className="session-timer__controls">
                {!isTimerRunning ? (
                  <button type="button" className="button" onClick={startTimer}>
                    Iniciar
                  </button>
                ) : (
                  <button type="button" className="ghost-button" onClick={pauseTimer}>
                    Pausar
                  </button>
                )}
                <button
                  type="button"
                  className="ghost-button"
                  onClick={applyTimerValue}
                  disabled={timerSeconds === 0}
                >
                  Usar tempo
                </button>
                <button type="button" className="ghost-button" onClick={resetTimer}>
                  Zerar
                </button>
              </div>
            </div>

            <div className="form__row">
              <label>
                Minutos lidos
                <input
                  type="number"
                  min="0"
                  name="durationMinutes"
                  value={form.durationMinutes}
                  onChange={handleChange}
                  placeholder="Use o cronômetro se preferir"
                />
              </label>

              <label>
                Páginas lidas
                <input
                  type="number"
                  min="0"
                  name="pagesRead"
                  value={form.pagesRead}
                  onChange={handleChange}
                  required
                />
              </label>
            </div>

            <div className="form__row">
              <label>
                Humor
                <select name="mood" value={form.mood} onChange={handleChange}>
                  {readingMoodOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Página final (opcional)
                <input
                  type="number"
                  min="0"
                  name="pageAfterSession"
                  value={form.pageAfterSession}
                  onChange={handleChange}
                  placeholder="Ex: 132"
                />
              </label>
            </div>

            <label>
              Anotações
              <textarea
                name="notes"
                rows={3}
                value={form.notes}
                onChange={handleChange}
                placeholder="Resumo rápido, trechos marcantes ou comentários sobre a sessão."
              />
            </label>

            <button type="submit" className="button">
              Registrar sessão
            </button>
          </form>
        </section>

        <section className="home-card">
          <header className="home-card__header">
            <div>
              <h3>Últimas sessões</h3>
              <small>Histórico recente para manter o foco</small>
            </div>
          </header>

          {orderedSessions.length === 0 ? (
            <p className="muted">Nenhuma sessão registrada. Use o formulário para iniciar.</p>
          ) : (
            <ul className="home-feed">
              {orderedSessions.slice(0, 6).map((session) => {
                const book = books.find((item) => item.id === session.bookId);
                const createdAt = session.createdAt ? new Date(session.createdAt) : null;
                return (
                  <li key={session.id} className="home-feed__item">
                    <div>
                      <strong>{book?.title ?? 'Sessão de leitura'}</strong>
                      <span>
                        {session.pagesRead} páginas • {session.durationMinutes} min
                      </span>
                    </div>
                    <div className="session-history__meta">
                      <span className="chip chip--ghost">{session.mood ?? 'equilibrado'}</span>
                      {createdAt && (
                        <small>
                          {createdAt.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}
                        </small>
                      )}
                      {session.pageAfterSession != null && (
                        <small>Página final: {session.pageAfterSession}</small>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {sessionStats.totalSessions > 6 && (
            <p className="muted">
              Exibindo as 6 sessões mais recentes. Consulte o relatório completo em Estatísticas.
            </p>
          )}
        </section>
      </div>

      <aside className="home-dashboard__aside">
        <section className="home-aside-card">
          <header className="home-card__header">
            <div>
              <h3>Convites pendentes</h3>
              <small>Coordene suas leituras em dupla</small>
            </div>
          </header>
          {sharedSessionInvites.length === 0 ? (
            <p className="muted">Nenhuma sessão compartilhada até agora.</p>
          ) : (
            <ul className="home-aside-list">
              {sharedSessionInvites.map((invite) => {
                const isCreator = invite.creatorId === currentUser.id;
                const statusLabel = {
                  pending: 'Pendente',
                  accepted: 'Aceita',
                  declined: 'Recusada',
                  completed: 'Concluída',
                }[invite.status];
                const scheduled =
                  invite.scheduledAt &&
                  new Date(invite.scheduledAt).toLocaleString('pt-BR', {
                    day: '2-digit',
                    month: 'long',
                    hour: '2-digit',
                    minute: '2-digit',
                  });

                return (
                  <li key={invite.id}>
                    <div>
                      <strong>{invite.book?.title ?? 'Livro'}</strong>
                      <span>
                        {invite.durationMinutes} min • {statusLabel} • {isCreator ? 'Você convidou' : 'Você foi convidado'}
                      </span>
                      {scheduled && <small>Agendado para {scheduled}</small>}
                    </div>
                    <div className="session-invite__actions">
                      {invite.status === 'pending' && invite.participantId === currentUser.id && (
                        <>
                          <button
                            type="button"
                            className="button"
                            onClick={() => handleRespondInvite(invite.id, 'accept')}
                          >
                            Aceitar
                          </button>
                          <button
                            type="button"
                            className="ghost-button"
                            onClick={() => handleRespondInvite(invite.id, 'decline')}
                          >
                            Recusar
                          </button>
                        </>
                      )}

                      {invite.status === 'accepted' && (
                        <button
                          type="button"
                          className="button"
                          onClick={() => handleCompleteInvite(invite)}
                        >
                          Registrar sessão conjunta
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="home-aside-card">
          <header className="home-card__header">
            <div>
              <h3>Convidar amigo</h3>
              <small>Agende sessões compartilhadas</small>
            </div>
          </header>
          {friends.length === 0 ? (
            <p className="muted">Adicione amigos para convidá-los para sessões em tempo real.</p>
          ) : (
            <form className="form form--stacked" onSubmit={handleSharedInvite}>
              <label>
                Selecionar amigo
                <select
                  name="friendId"
                  value={sharedForm.friendId}
                  onChange={handleSharedFormChange}
                  required
                >
                  <option value="">Selecione um amigo</option>
                  {friends.map((friend) => (
                    <option key={friend.id} value={friend.id}>
                      {friend.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Livro escolhido
                <select
                  name="bookId"
                  value={sharedForm.bookId}
                  onChange={handleSharedFormChange}
                  required
                >
                  <option value="">Selecione um livro</option>
                  {books.map((book) => (
                    <option key={book.id} value={book.id}>
                      {book.title}
                    </option>
                  ))}
                </select>
              </label>

              <div className="form__row">
                <label>
                  Duração (min)
                  <input
                    type="number"
                    min="10"
                    name="durationMinutes"
                    value={sharedForm.durationMinutes}
                    onChange={handleSharedFormChange}
                    required
                  />
                </label>

                <label>
                  Data (opcional)
                  <input
                    type="datetime-local"
                    name="scheduledAt"
                    value={sharedForm.scheduledAt}
                    onChange={handleSharedFormChange}
                  />
                </label>
              </div>

              <button type="submit" className="button" disabled={!sharedForm.friendId || !sharedForm.bookId}>
                Enviar convite
              </button>
            </form>
          )}
        </section>
      </aside>
    </section>
  );
}

