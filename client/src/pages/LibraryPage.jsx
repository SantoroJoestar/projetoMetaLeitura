import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../contexts/AppContext.jsx';
import { api } from '../services/api.js';

const initialFormState = {
  title: '',
  author: '',
  totalPages: '',
  genre: '',
  language: 'pt-BR',
  coverUrl: '',
};

export function LibraryPage() {
  const {
    currentUser,
    books,
    createBook,
    updateBook,
    deleteBook,
    updateBookProgress,
    rateBook,
    isInitializing,
    setFeedback,
    sessions,
    posts,
    communityPosts,
  } = useApp();
  const [activeTab, setActiveTab] = useState('form');
  const [form, setForm] = useState(initialFormState);
  const [editingBookId, setEditingBookId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [progressDrafts, setProgressDrafts] = useState({});
  const [viewMode, setViewMode] = useState('grid');
  const [sortKey, setSortKey] = useState('title');
  const [shelfFilter, setShelfFilter] = useState('all');
  const searchDebounceRef = useRef();

  useEffect(() => {
    if (!editingBookId) {
      setForm(initialFormState);
    }
  }, [editingBookId]);

  const sortedBooks = useMemo(() => {
    const list = [...books];

    switch (sortKey) {
      case 'author':
        return list.sort((a, b) => (a.author || '').localeCompare(b.author || '', 'pt-BR'));
      case 'recent':
        return list.sort(
          (a, b) =>
            new Date(b.updatedAt ?? b.createdAt ?? 0).getTime() -
            new Date(a.updatedAt ?? a.createdAt ?? 0).getTime(),
        );
      case 'title':
      default:
        return list.sort((a, b) => (a.title || '').localeCompare(b.title || '', 'pt-BR'));
    }
  }, [books, sortKey]);

  const libraryStats = useMemo(() => {
    const total = books.length;
    const completed = books.filter((book) => book.currentPage === book.totalPages).length;
    const totalPages = books.reduce((sum, book) => sum + Number(book.totalPages ?? 0), 0);
    const ratedBooks = books.filter((book) => book.ratingsCount > 0);
    const averageRating =
      ratedBooks.length > 0
        ? (
            ratedBooks.reduce((sum, book) => sum + Number(book.averageRating ?? 0), 0) /
            ratedBooks.length
          ).toFixed(1)
        : '0.0';
    const withCover = books.filter((book) => book.coverUrl).length;

    return {
      total,
      completed,
      totalPages,
      averageRating,
      withCover,
    };
  }, [books]);

  const allCommunityPosts = useMemo(
    () =>
      Object.values(communityPosts ?? {}).reduce(
        (accumulator, list) => [...accumulator, ...(list ?? [])],
        [],
      ),
    [communityPosts],
  );

  const reviewPostIds = useMemo(() => {
    const feedIds = (posts ?? []).map((post) => post.bookId).filter(Boolean);
    const communityIds = allCommunityPosts.map((post) => post.bookId).filter(Boolean);
    return new Set([...feedIds, ...communityIds]);
  }, [posts, allCommunityPosts]);

  const bookSessionsMap = useMemo(() => {
    const map = new Map();
    sessions.forEach((session) => {
      if (!map.has(session.bookId)) {
        map.set(session.bookId, []);
      }
      map.get(session.bookId).push(session);
    });
    return map;
  }, [sessions]);

  const shelvesDefinition = useMemo(
    () => [
      { key: 'all', label: 'Todos' },
      { key: 'reading', label: 'Lendo' },
      { key: 'planned', label: 'Quero ler' },
      { key: 'completed', label: 'Concluídos' },
      { key: 'favorites', label: 'Favoritos' },
      { key: 'rated', label: 'Avaliados' },
      { key: 'reviewed', label: 'Resenhados' },
      { key: 'abandoned', label: 'Abandonados' },
      { key: 'rereading', label: 'Relendo' },
    ],
    [],
  );

  const shelfCounts = useMemo(() => {
    const counts = new Map(shelvesDefinition.map((shelf) => [shelf.key, 0]));

    books.forEach((book) => {
      const sessionsForBook = bookSessionsMap.get(book.id) ?? [];
      const sortedSessions = [...sessionsForBook].sort(
        (a, b) => new Date(a.createdAt ?? 0) - new Date(b.createdAt ?? 0),
      );
      const lastSession = sortedSessions[sortedSessions.length - 1] ?? null;
      const lastSessionDate = lastSession ? new Date(lastSession.createdAt ?? Date.now()) : null;
      const daysSinceLastSession = lastSessionDate
        ? (Date.now() - lastSessionDate.getTime()) / (1000 * 60 * 60 * 24)
        : Infinity;
      const completedSessions = sortedSessions.filter(
        (session) => Number(session.pageAfterSession ?? 0) >= Number(book.totalPages ?? 0),
      ).length;

      const apply = (key) => counts.set(key, (counts.get(key) ?? 0) + 1);

      apply('all');

      if (book.status === 'reading') {
        apply('reading');
      }

      if (book.status === 'planned') {
        apply('planned');
      }

      if (book.status === 'completed') {
        apply('completed');
      }

      if ((book.averageRating ?? 0) >= 4.5 || (book.isFavorite ?? false)) {
        apply('favorites');
      }

      if ((book.ratingsCount ?? 0) > 0) {
        apply('rated');
      }

      if (reviewPostIds.has(book.id)) {
        apply('reviewed');
      }

      if (book.status === 'reading' && daysSinceLastSession > 45) {
        apply('abandoned');
      }

      if (completedSessions >= 2) {
        apply('rereading');
      }
    });

    return counts;
  }, [books, shelvesDefinition, bookSessionsMap, reviewPostIds]);

  const filteredBooks = useMemo(() => {
    const filterMatches = (book) => {
      if (shelfFilter === 'all') return true;

      const sessionsForBook = bookSessionsMap.get(book.id) ?? [];
      const sortedSessions = [...sessionsForBook].sort(
        (a, b) => new Date(a.createdAt ?? 0) - new Date(b.createdAt ?? 0),
      );
      const lastSession = sortedSessions[sortedSessions.length - 1] ?? null;
      const lastSessionDate = lastSession ? new Date(lastSession.createdAt ?? Date.now()) : null;
      const daysSinceLastSession = lastSessionDate
        ? (Date.now() - lastSessionDate.getTime()) / (1000 * 60 * 60 * 24)
        : Infinity;
      const completedSessions = sortedSessions.filter(
        (session) => Number(session.pageAfterSession ?? 0) >= Number(book.totalPages ?? 0),
      ).length;

      switch (shelfFilter) {
        case 'reading':
          return book.status === 'reading';
        case 'planned':
          return book.status === 'planned';
        case 'completed':
          return book.status === 'completed';
        case 'favorites':
          return (book.averageRating ?? 0) >= 4.5 || (book.isFavorite ?? false);
        case 'rated':
          return (book.ratingsCount ?? 0) > 0;
        case 'reviewed':
          return reviewPostIds.has(book.id);
        case 'abandoned':
          return book.status === 'reading' && daysSinceLastSession > 45;
        case 'rereading':
          return completedSessions >= 2;
        default:
          return true;
      }
    };

    return sortedBooks.filter(filterMatches);
  }, [sortedBooks, shelfFilter, bookSessionsMap, reviewPostIds]);

  const pageMeter = useMemo(() => {
    const now = new Date();
    const data = [];
 
    for (let i = 6; i >= 0; i -= 1) {
      const day = new Date(now);
      day.setDate(now.getDate() - i);
      const key = day.toISOString().slice(0, 10);
      const pages = sessions
        .filter((session) => {
          const sessionDate = new Date(session.createdAt ?? session.updatedAt ?? Date.now());
          const sessionKey = sessionDate.toISOString().slice(0, 10);
          return sessionKey === key;
        })
        .reduce((sum, session) => sum + Number(session.pagesRead ?? 0), 0);
 
      data.push({
        date: key,
        pages,
      });
    }
 
    const max = Math.max(...data.map((item) => item.pages), 1);
    return { data, max };
  }, [sessions]);

  if (isInitializing) {
    return null;
  }

  if (!currentUser) {
    return (
      <section className="library-dashboard">
        <div className="library-dashboard__main">
          <section className="library-card">
            <h1>Carregando informações do leitor...</h1>
          </section>
        </div>
      </section>
    );
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((state) => ({ ...state, [name]: value }));
  };

  const resetForm = () => {
    setForm(initialFormState);
    setEditingBookId(null);
    setSearchResults([]);
    setSearchQuery('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const payload = {
      title: form.title,
      author: form.author,
      totalPages: Number(form.totalPages),
      genre: form.genre || 'geral',
      language: form.language || 'pt-BR',
      coverUrl: form.coverUrl || null,
    };

    if (Number.isNaN(payload.totalPages) || payload.totalPages <= 0) {
      setFeedback('Informe um número de páginas válido.');
      return;
    }

    if (editingBookId) {
      await updateBook(editingBookId, payload);
    } else {
      await createBook(payload);
    }

    resetForm();
    setActiveTab('list');
  };

  const handleEdit = (book) => {
    setEditingBookId(book.id);
    setForm({
      title: book.title,
      author: book.author,
      totalPages: String(book.totalPages),
      genre: book.genre ?? '',
      language: book.language ?? 'pt-BR',
      coverUrl: book.coverUrl ?? '',
    });
    setActiveTab('form');
  };

  const handleDelete = async (bookId) => {
    const confirmation = window.confirm('Tem certeza que deseja excluir este livro?');
    if (!confirmation) return;

    await deleteBook(bookId);
    if (editingBookId === bookId) {
      resetForm();
    }
  };

  const handleUpdateProgress = async (bookId, page, totalPages) => {
    const parsedPage = Number(page);
    if (!Number.isFinite(parsedPage) || parsedPage < 0 || parsedPage > totalPages) {
      setFeedback('Informe uma página válida dentro do total do livro.');
      return;
    }
    await updateBookProgress(bookId, parsedPage);
    setProgressDrafts((prev) => ({ ...prev, [bookId]: String(parsedPage) }));
  };

  const handleChangeProgress = (bookId, value) => {
    setProgressDrafts((prev) => ({ ...prev, [bookId]: value }));
  };

  useEffect(() => {
    if (searchDebounceRef.current) {
      clearTimeout(searchDebounceRef.current);
    }

    if (!searchQuery.trim() || searchQuery.trim().length < 3) {
      setSearchResults([]);
      return undefined;
    }

    searchDebounceRef.current = setTimeout(async () => {
      try {
        setSearching(true);
        setSearchError('');
        let results = [];
        try {
          results = await api.searchBooks(searchQuery.trim());
        } catch (error) {
          if (error?.status !== 0) {
            try {
              const response = await fetch(
                `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(searchQuery.trim())}&langRestrict=pt&maxResults=8`,
              );
              const payload = await response.json();
              results = (payload.items ?? []).map((item) => ({
                id: item.id,
                title: item.volumeInfo?.title ?? 'Título indisponível',
                author: item.volumeInfo?.authors?.[0] ?? 'Autor desconhecido',
                pageCount: item.volumeInfo?.pageCount ?? null,
                language: item.volumeInfo?.language ?? 'pt',
                coverUrl: item.volumeInfo?.imageLinks?.thumbnail ?? '',
                genre: item.volumeInfo?.categories?.[0] ?? '',
              }));
            } catch {
              setSearchError('Não foi possível buscar livros no momento.');
            }
          } else {
            setSearchError(error.message ?? 'Não foi possível buscar livros no momento.');
          }
        }
        setSearchResults(results ?? []);
      } catch (error) {
        setFeedback(error.message ?? 'Não foi possível buscar livros no momento.');
      } finally {
        setSearching(false);
      }
    }, 500);

    return () => {
      if (searchDebounceRef.current) {
        clearTimeout(searchDebounceRef.current);
      }
    };
  }, [searchQuery, setFeedback]);

  const handleSelectSuggestion = (suggestion) => {
    setForm({
      title: suggestion.title ?? '',
      author: suggestion.author ?? '',
      totalPages: suggestion.pageCount ? String(suggestion.pageCount) : '',
      genre: suggestion.genre ?? '',
      language: suggestion.language ?? 'pt-BR',
      coverUrl: suggestion.coverUrl ?? '',
    });
    setSearchResults([]);
    if (!editingBookId) {
      setActiveTab('form');
    }
  };

  return (
    <section className="library-dashboard">
      <div className="library-dashboard__main">
        <section className="library-hero">
          <div className="library-hero__header">
            <div>
              <span className="library-hero__badge">Coleção</span>
              <h1>Minha biblioteca</h1>
              <p>
                Centralize seus títulos favoritos, acompanhe progresso e transforme cada leitura em
                recomendações precisas.
              </p>
            </div>

            <div className="library-hero__stats">
              <div>
                <small>Total de livros</small>
                <strong>{libraryStats.total}</strong>
                <span>{libraryStats.completed} concluídos</span>
              </div>
              <div>
                <small>Páginas catalogadas</small>
                <strong>{libraryStats.totalPages}</strong>
                <span>Soma dos volumes</span>
              </div>
              <div>
                <small>Média de avaliações</small>
                <strong>{libraryStats.averageRating}</strong>
                <span>{books.filter((book) => book.ratingsCount).length} títulos avaliados</span>
              </div>
              <div>
                <small>Capas personalizadas</small>
                <strong>{libraryStats.withCover}</strong>
                <span>Livros com artes</span>
              </div>
            </div>
          </div>

          <aside className="library-hero__tips">
            <div className="library-hero__card">
              <header>
                <span>Assistente</span>
                <strong>Busque novas referências</strong>
              </header>
              <p>
                Use a pesquisa integrada ao Google Books para preencher automaticamente título, autor e
                capa. Catálogos completos rendem recomendações melhores.
              </p>
            </div>
          </aside>
        </section>

        <section className="library-card">
          <header className="home-card__header">
            <div>
              <h3>Paginômetro semanal</h3>
              <small>Páginas lidas nos últimos 7 dias</small>
            </div>
          </header>
          <div className="page-meter">
            {pageMeter.data.map((item) => {
              const percentage = Math.round((item.pages / pageMeter.max) * 100);
              const weekday = new Date(item.date).toLocaleDateString('pt-BR', {
                weekday: 'short',
              });
              return (
                <div key={item.date} className="page-meter__bar" title={`${item.pages} páginas`}>
                  <div className="page-meter__value" style={{ height: `${percentage}%` }} />
                  <span>{weekday}</span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="library-card">
          <div className="library-toolbar">
            <div className="library-tabs">
              <button
                type="button"
                className={`tab-button ${activeTab === 'form' ? 'tab-button--active' : ''}`}
                onClick={() => setActiveTab('form')}
              >
                {editingBookId ? 'Editar livro' : 'Adicionar livro'}
              </button>
              <button
                type="button"
                className={`tab-button ${activeTab === 'list' ? 'tab-button--active' : ''}`}
                onClick={() => setActiveTab('list')}
              >
                Minha lista ({filteredBooks.length})
              </button>
            </div>

            <div className="library-toolbar__actions">
              <button
                type="button"
                className="button"
                onClick={() => {
                  resetForm();
                  setActiveTab('form');
                }}
              >
                + Novo livro
              </button>
            </div>

            <div className="library-search">
              <input
                type="search"
                placeholder="Buscar no Google Books (título, autor ou ISBN)"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
              />
              <span>{searching ? 'Buscando...' : 'Digite pelo menos 3 letras para pesquisar'}</span>
              {searchError ? <small className="form-error">{searchError}</small> : null}
            </div>
            <div className="library-shelves">
              {shelvesDefinition.map((shelf) => (
                <button
                  key={shelf.key}
                  type="button"
                  className={shelfFilter === shelf.key ? 'chip chip--active' : 'chip chip--ghost'}
                  onClick={() => setShelfFilter(shelf.key)}
                >
                  {shelf.label}
                  <span>{shelfCounts.get(shelf.key) ?? 0}</span>
                </button>
              ))}
            </div>
            <div className="library-controls">
              <div className="library-controls__group">
                <span>Exibição</span>
                <div className="library-controls__buttons">
                  <button
                    type="button"
                    className={viewMode === 'grid' ? 'chip chip--active' : 'chip chip--ghost'}
                    onClick={() => setViewMode('grid')}
                  >
                    Colunas
                  </button>
                  <button
                    type="button"
                    className={viewMode === 'list' ? 'chip chip--active' : 'chip chip--ghost'}
                    onClick={() => setViewMode('list')}
                  >
                    Lista
                  </button>
                </div>
              </div>
              <div className="library-controls__group">
                <label>
                  Ordenar por
                  <select value={sortKey} onChange={(event) => setSortKey(event.target.value)}>
                    <option value="title">Título</option>
                    <option value="author">Autor</option>
                    <option value="recent">Mais recentes</option>
                  </select>
                </label>
              </div>
            </div>
          </div>

          {searchResults.length > 0 && (
            <div className="search-results">
              <strong>Sugestões encontradas</strong>
              <ul className="list">
                {searchResults.map((result) => (
                  <li key={result.id} className="list__item">
                    <div className="book-suggestion">
                      {result.coverUrl ? (
                        <img
                          src={result.coverUrl}
                          alt={`Capa de ${result.title}`}
                          className="book-cover book-cover--small"
                          loading="lazy"
                        />
                      ) : (
                        <div className="book-cover book-cover--placeholder">📘</div>
                      )}
                      <div>
                        <strong>{result.title}</strong>
                        <span>{result.author}</span>
                        {result.pageCount ? (
                          <small>
                            {result.pageCount} páginas • {result.language?.toUpperCase()}
                          </small>
                        ) : (
                          <small>Idioma: {result.language?.toUpperCase() ?? 'N/A'}</small>
                        )}
                      </div>
                    </div>
                    <button type="button" className="button" onClick={() => handleSelectSuggestion(result)}>
                      Usar dados
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {activeTab === 'form' ? (
            <form className="form form--stacked" onSubmit={handleSubmit}>
              <label>
                Título
                <input type="text" name="title" value={form.title} onChange={handleChange} required />
              </label>

              <label>
                Autor
                <input type="text" name="author" value={form.author} onChange={handleChange} required />
              </label>

              <div className="form__row">
                <label>
                  Total de páginas
                  <input
                    type="number"
                    min="1"
                    name="totalPages"
                    value={form.totalPages}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label>
                  Gênero
                  <input
                    type="text"
                    name="genre"
                    value={form.genre}
                    onChange={handleChange}
                    placeholder="fantasia, romance..."
                  />
                </label>
              </div>

              <div className="form__row">
                <label>
                  Idioma
                  <input type="text" name="language" value={form.language} onChange={handleChange} />
                </label>

                <label>
                  Capa (URL)
                  <input type="url" name="coverUrl" value={form.coverUrl} onChange={handleChange} />
                </label>
              </div>

              <div className="form__actions">
                <button type="submit" className="button">
                  {editingBookId ? 'Salvar alterações' : 'Cadastrar livro'}
                </button>
                {editingBookId && (
                  <button type="button" className="ghost-button" onClick={resetForm}>
                    Cancelar edição
                  </button>
                )}
              </div>
            </form>
          ) : (
            <div className="library-list-wrapper">
              {filteredBooks.length === 0 ? (
                <p className="muted">Nenhum livro cadastrado ainda. Comece adicionando seus títulos favoritos!</p>
              ) : viewMode === 'grid' ? (
                <div className="library-grid">
                  {filteredBooks.map((book) => {
                    const progress = Math.round((book.currentPage / book.totalPages) * 100) || 0;
                    const draftValue = progressDrafts[book.id] ?? String(book.currentPage ?? 0);
                    return (
                      <article key={book.id} className="book-card">
                        <div className="book-card__head">
                          {book.coverUrl ? (
                            <img
                              src={book.coverUrl}
                              alt={`Capa de ${book.title}`}
                              className="book-cover"
                              loading="lazy"
                            />
                          ) : (
                            <div className="book-cover book-cover--placeholder">📘</div>
                          )}
                          <div>
                            <strong>{book.title}</strong>
                            <span>{book.author}</span>
                          </div>
                        </div>
                        <div className="book-card__meta">
                          <span>{book.genre || 'Sem gênero'}</span>
                          <span>{book.totalPages} páginas</span>
                        </div>
                        <div className="book-card__progress">
                          <div className="progress-bar">
                            <div className="progress-bar__fill" style={{ width: `${progress}%` }} />
                          </div>
                          <small>{progress}% concluído</small>
                          <div className="progress-editor">
                            <label>
                              Página atual
                              <input
                                type="number"
                                min="0"
                                max={book.totalPages}
                                value={draftValue}
                                onChange={(event) => handleChangeProgress(book.id, event.target.value)}
                              />
                            </label>
                            <button
                              type="button"
                              className="button button--tiny"
                              onClick={() => handleUpdateProgress(book.id, draftValue, book.totalPages)}
                            >
                              Atualizar
                            </button>
                          </div>
                        </div>
                        <div className="book-card__actions">
                          <button type="button" className="ghost-button" onClick={() => handleEdit(book)}>
                            Editar
                          </button>
                          <button type="button" className="ghost-button" onClick={() => rateBook(book.id, { rating: 5 })}>
                            Dar 5 estrelas
                          </button>
                          <button type="button" className="ghost-button" onClick={() => handleDelete(book.id)}>
                            Remover
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <table className="library-table">
                  <thead>
                    <tr>
                      <th>Título</th>
                      <th>Autor</th>
                      <th>Gênero</th>
                      <th>Páginas</th>
                      <th>Progresso</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBooks.map((book) => {
                      const progress = Math.round((book.currentPage / book.totalPages) * 100) || 0;
                      const draftValue = progressDrafts[book.id] ?? String(book.currentPage ?? 0);
                      return (
                        <tr key={book.id}>
                          <td>
                            <div className="library-table__title">
                              {book.coverUrl ? (
                                <img
                                  src={book.coverUrl}
                                  alt="Capa"
                                  loading="lazy"
                                  className="library-table__cover"
                                />
                              ) : (
                                <span className="library-table__placeholder">📘</span>
                              )}
                              <div>
                                <strong>{book.title}</strong>
                                <small>{book.language?.toUpperCase() ?? 'PT-BR'}</small>
                              </div>
                            </div>
                          </td>
                          <td>{book.author}</td>
                          <td>{book.genre || '—'}</td>
                          <td>{book.totalPages}</td>
                          <td>
                            <div className="library-table__progress">
                              <div className="progress-bar">
                                <div className="progress-bar__fill" style={{ width: `${progress}%` }} />
                              </div>
                              <small>{progress}%</small>
                              <div className="progress-editor">
                                <label>
                                  <span className="sr-only">Página atual</span>
                                  <input
                                    type="number"
                                    min="0"
                                    max={book.totalPages}
                                    value={draftValue}
                                    onChange={(event) => handleChangeProgress(book.id, event.target.value)}
                                  />
                                </label>
                                <button
                                  type="button"
                                  className="button button--tiny"
                                  onClick={() => handleUpdateProgress(book.id, draftValue, book.totalPages)}
                                >
                                  Atualizar
                                </button>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="library-table__actions">
                              <button type="button" className="ghost-button" onClick={() => handleEdit(book)}>
                                Editar
                              </button>
                              <button
                                type="button"
                                className="ghost-button"
                                onClick={() => rateBook(book.id, { rating: 5 })}
                              >
                                Dar 5 estrelas
                              </button>
                              <button type="button" className="ghost-button" onClick={() => handleDelete(book.id)}>
                                Remover
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </section>
      </div>

      <aside className="library-dashboard__aside">
        <section className="library-aside-card">
          <header className="profile-card__header">
            <div>
              <h3>Resumo rápido</h3>
              <small>Estatísticas atualizadas da estante</small>
            </div>
          </header>
          <ul className="home-aside-metrics">
            <li>
              <strong>{libraryStats.total}</strong>
              <span>Livros cadastrados</span>
              <small>Total disponível na biblioteca</small>
            </li>
            <li>
              <strong>{libraryStats.completed}</strong>
              <span>Livros concluídos</span>
              <small>Número de títulos finalizados</small>
            </li>
            <li>
              <strong>{libraryStats.withCover}</strong>
              <span>Capas personalizadas</span>
              <small>Livros com artes cadastradas</small>
            </li>
          </ul>
        </section>

        <section className="library-aside-card">
          <header className="profile-card__header">
            <div>
              <h3>Dicas de organização</h3>
              <small>Deixe sua biblioteca ainda mais eficiente</small>
            </div>
          </header>
          <ul className="home-aside-list">
            <li>
              <div>
                <strong>Avalie seus livros</strong>
                <span>Adicione notas para receber recomendações melhores.</span>
              </div>
            </li>
            <li>
              <div>
                <strong>Classifique por gênero</strong>
                <span>Use o campo "gênero" para agrupar leituras semelhantes.</span>
              </div>
            </li>
            <li>
              <div>
                <strong>Atualize o progresso</strong>
                <span>Registre a página atual para acompanhar estatísticas precisas.</span>
              </div>
            </li>
          </ul>
        </section>
      </aside>
    </section>
  );
}

