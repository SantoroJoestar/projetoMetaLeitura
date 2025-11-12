import { useEffect, useMemo, useState } from 'react';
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

  const readingSummary = useMemo(() => {
    if (!sessions.length) {
      return null;
    }

    const totalMinutes = sessions.reduce((sum, session) => sum + session.durationMinutes, 0);
    const totalPages = sessions.reduce((sum, session) => sum + session.pagesRead, 0);

    return {
      totalMinutes,
      totalPages,
    };
  }, [sessions]);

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
      <header className="page__header">
        <h1>Sessões de leitura</h1>
        <p>Registre suas leituras diárias manualmente ou usando o cronômetro embutido.</p>
      </header>

      <div className="grid">
        <article className="card">
          <h2>Nova sessão</h2>
          <form className="form" onSubmit={handleSubmit}>
            <label>
              Livro
              <select name="bookId" value={form.bookId} onChange={handleChange} required>
                <option value="">Selecione um livro</option>
                {books.map((book) => (
                  <option key={book.id} value={book.id}>
                    {book.title}
                  </option>
                ))}
              </select>
            </label>

            <div className="timer">
              <div className="timer__display">{formatTime(timerSeconds)}</div>
              <div className="timer__actions">
                {!isTimerRunning ? (
                  <button type="button" onClick={startTimer}>
                    Iniciar
                  </button>
                ) : (
                  <button type="button" onClick={pauseTimer}>
                    Pausar
                  </button>
                )}
                <button type="button" onClick={applyTimerValue} disabled={timerSeconds === 0}>
                  Usar tempo
                </button>
                <button type="button" onClick={resetTimer}>
                  Zerar
                </button>
              </div>
            </div>

            <div className="form__row">
              <label>
                Minutos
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

            <label>
              Como estava se sentindo?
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
              />
            </label>

            <label>
              Notas
              <textarea name="notes" rows={3} value={form.notes} onChange={handleChange} />
            </label>

            <button type="submit">Registrar sessão</button>
          </form>
        </article>

        <article className="card">
          <h2>Histórico</h2>
          {sessions.length === 0 ? (
            <p>Nenhuma sessão registrada.</p>
          ) : (
            <ul className="list">
              {sessions.map((session) => {
                const book = books.find((item) => item.id === session.bookId);
                return (
                  <li key={session.id} className="list__item">
                    <div>
                      <strong>{book?.title ?? 'Livro'}</strong>
                      <span>
                        {session.pagesRead} páginas em {session.durationMinutes} minutos
                      </span>
                    </div>
                    <small>Humor: {session.mood}</small>
                  </li>
                );
              })}
            </ul>
          )}

          {readingSummary && (
            <footer className="summary">
              <strong>Resumo recente</strong>
              <span>
                {readingSummary.totalPages} páginas e {readingSummary.totalMinutes} minutos registrados.
              </span>
            </footer>
          )}
        </article>
      </div>

      <div className="grid">
        <article className="card">
          <h2>Convidar amigo para sessão conjunta</h2>
          {friends.length === 0 ? (
            <p>Adicione amigos para convidá-los para sessões em tempo real.</p>
          ) : (
            <form className="form" onSubmit={handleSharedInvite}>
              <label>
                Amigo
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
                Livro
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

              <button type="submit" disabled={!sharedForm.friendId || !sharedForm.bookId}>
                Enviar convite
              </button>
            </form>
          )}
        </article>

        <article className="card">
          <h2>Sessões compartilhadas</h2>
          {sharedSessionInvites.length === 0 ? (
            <p>Nenhuma sessão compartilhada até agora.</p>
          ) : (
            <ul className="list">
              {sharedSessionInvites.map((invite) => {
                const isCreator = invite.creatorId === currentUser.id;
                const statusLabel = {
                  pending: 'Pendente',
                  accepted: 'Aceita',
                  declined: 'Recusada',
                  completed: 'Concluída',
                }[invite.status];
                return (
                  <li key={invite.id} className="list__item list__item--stacked">
                    <div>
                      <strong>{invite.book?.title ?? 'Livro'}</strong>
                      <span>
                        {invite.durationMinutes} min • {statusLabel} •{' '}
                        {isCreator ? 'Você convidou' : 'Você foi convidado'}
                      </span>
                      {invite.scheduledAt && (
                        <small>
                          Agendado para{' '}
                          {new Date(invite.scheduledAt).toLocaleString('pt-BR', {
                            day: '2-digit',
                            month: '2-digit',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </small>
                      )}
                    </div>
                    <div className="list__actions">
                      {invite.status === 'pending' && invite.participantId === currentUser.id && (
                        <>
                          <button type="button" onClick={() => handleRespondInvite(invite.id, 'accept')}>
                            Aceitar
                          </button>
                          <button type="button" onClick={() => handleRespondInvite(invite.id, 'decline')}>
                            Recusar
                          </button>
                        </>
                      )}

                      {invite.status === 'accepted' && (
                        <button type="button" onClick={() => handleCompleteInvite(invite)}>
                          Registrar sessão conjunta
                        </button>
                      )}
                    </div>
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

