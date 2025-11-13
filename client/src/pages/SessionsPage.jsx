import { useEffect, useMemo, useRef, useState } from 'react';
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

  useEffect(() => {
    if (!isTimerRunning) {
      return undefined;
    }

    const interval = setInterval(() => {
      setTimerSeconds((seconds) => seconds + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isTimerRunning]);

  const sessionStats = useMemo(() => {
    const totalSessions = sessions.length;
    const totalMinutes = sessions.reduce(
      (sum, session) => sum + Number(session.durationMinutes ?? 0),
      0,
    );
    const totalPages = sessions.reduce(
      (sum, session) => sum + Number(session.pagesRead ?? 0),
      0,
    );
    const averagePace = totalMinutes
      ? `${Math.round((totalPages / totalMinutes) * 10) / 10} pág/min`
      : '—';

    const pendingInvites = sharedSessionInvites.filter((invite) => invite.status === 'pending');
    const upcomingInvite = sharedSessionInvites
      .filter((invite) => invite.scheduledAt && invite.status === 'accepted')
      .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime())[0] ?? null;

    const favouriteMood = (() => {
      if (!sessions.length) return null;
      const count = sessions.reduce((acc, session) => {
        const key = session.mood ?? 'equilibrado';
        acc[key] = (acc[key] ?? 0) + 1;
        return acc;
      }, {});
      return Object.entries(count).sort(([, a], [, b]) => b - a)[0]?.[0] ?? null;
    })();

    return {
      totalSessions,
      totalMinutes,
      totalPages,
      averagePace,
      pendingInvites: pendingInvites.length,
      upcomingInvite,
      favouriteMood,
    };
  }, [sessions, sharedSessionInvites]);

  if (isInitializing) {
    return null;
  }

  if (!currentUser) {
    return (
      <section className="page">
        <header className="page__header">
          <h1>Sessões de leitura</h1>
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

    await registerSession({
      bookId: form.bookId,
      durationMinutes: Number(form.durationMinutes),
      pagesRead: Number(form.pagesRead),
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

  const handleCompleteInvite = async (invite) => {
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
  };

  return (
    <section className="page">
      <section className="page-hero page-hero--soft">
        <div className="page-hero__meta">
          <span className="chip">Rotina</span>
          <h1 className="page-hero__title">Sessões de leitura</h1>
          <p className="page-hero__subtitle">
            Registre leituras, convide amigos e acompanhe o ritmo com um cronômetro acolhedor e um histórico
            sempre ao alcance.
          </p>

          <div className="highlight-pills">
            <div className="highlight-pill">
              <span>Total de sessões</span>
              <strong>{sessionStats.totalSessions}</strong>
              <small>{sessionStats.totalMinutes} minutos guardados</small>
            </div>
            <div className="highlight-pill">
              <span>Páginas lidas</span>
              <strong>{sessionStats.totalPages}</strong>
              <small>Histórias que passaram pelas suas mãos</small>
            </div>
            <div className="highlight-pill">
              <span>Convites em aberto</span>
              <strong>{sessionStats.pendingInvites}</strong>
              <small>Chame alguém para dividir as páginas</small>
            </div>
          </div>
        </div>

        <div className="page-hero__figure">
          <div className="vision-highlight">
            <span>Próxima sessão</span>
            {sessionStats.upcomingInvite ? (
              <>
                <strong>{sessionStats.upcomingInvite.book?.title ?? 'Leitura coletiva'}</strong>
                <p>
                  Agendada para{' '}
                  {new Date(sessionStats.upcomingInvite.scheduledAt).toLocaleString('pt-BR', {
                    day: '2-digit',
                    month: 'long',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                  . Prepare o ambiente e convide quem ainda não confirmou.
                </p>
              </>
            ) : (
              <>
                <strong>Sem agenda marcada</strong>
                <p>
                  Convide um amigo ou inicie uma sessão rápida para manter sua constância. Seu humor favorito
                  tem sido {sessionStats.favouriteMood ?? 'equilibrado'}.
                </p>
              </>
            )}
          </div>
        </div>
      </section>

      <div className="page-stack">
        <section className="page-section">
          <div className="section-heading">
            <div>
              <h2>Registrar uma nova sessão</h2>
              <p>Escolha um livro, acompanhe o tempo e escreva o que achou da leitura.</p>
            </div>
          </div>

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
                  min="1"
                  name="durationMinutes"
                  value={form.durationMinutes}
                  onChange={handleChange}
                  required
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

        <section className="page-section">
          <div className="section-heading">
            <div>
              <h2>Histórico recente</h2>
              <p>Uma linha do tempo das últimas leituras registradas.</p>
            </div>
          </div>

          {sessions.length === 0 ? (
            <p className="muted">Nenhuma sessão registrada. Use o formulário para iniciar.</p>
          ) : (
            <ul className="session-history">
              {sessions.slice(0, 6).map((session) => {
                const book = books.find((item) => item.id === session.bookId);
                const createdAt = session.createdAt ? new Date(session.createdAt) : null;
                return (
                  <li key={session.id} className="session-history__item">
                    <div>
                      <strong>{book?.title ?? 'Sessão de leitura'}</strong>
                      <span>
                        {session.pagesRead} páginas • {session.durationMinutes} min
                      </span>
                    </div>
                    <div className="session-history__meta">
                      <span className="chip chip--ghost">{session.mood ?? 'equilibrado'}</span>
                      {createdAt && (
                        <small>{createdAt.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</small>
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

          {sessionStats.totalPages > 0 && (
            <footer className="summary">
              <strong>Resumo acumulado</strong>
              <span>
                {sessionStats.totalPages} páginas e {sessionStats.totalMinutes} minutos registrados em{' '}
                {sessionStats.totalSessions} sessões.
              </span>
            </footer>
          )}
        </section>

        <section className="page-section">
          <div className="section-heading">
            <div>
              <h2>Convidar um amigo</h2>
              <p>Compartilhe uma sessão para lerem juntos no mesmo horário.</p>
            </div>
          </div>

          {friends.length === 0 ? (
            <p className="muted">
              Adicione amigos para convidá-los para sessões em tempo real e registrar o progresso conjunto.
            </p>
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

        <section className="page-section">
          <div className="section-heading">
            <div>
              <h2>Sessões compartilhadas</h2>
              <p>Acompanhe convites enviados e recebidos.</p>
            </div>
          </div>

          {sharedSessionInvites.length === 0 ? (
            <p className="muted">Nenhuma sessão compartilhada até agora.</p>
          ) : (
            <ul className="session-invites">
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
                  <li key={invite.id} className="session-invite">
                    <div className="session-invite__info">
                      <strong>{invite.book?.title ?? 'Livro'}</strong>
                      <span>
                        {invite.durationMinutes} min • {statusLabel} •{' '}
                        {isCreator ? 'Você convidou' : 'Você foi convidado'}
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
      </div>
    </section>
  );
}

