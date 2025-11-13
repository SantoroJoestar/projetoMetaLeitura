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
  } = useApp();
  const [activeTab, setActiveTab] = useState('form');
  const [form, setForm] = useState(initialFormState);
  const [editingBookId, setEditingBookId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const searchDebounceRef = useRef();

  useEffect(() => {
    if (!editingBookId) {
      setForm(initialFormState);
    }
  }, [editingBookId]);

  const sortedBooks = useMemo(() => {
    return [...books].sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
  }, [books]);

  const libraryStats = useMemo(() => {
    if (!books.length) {
      return {
        total: 0,
        totalPages: 0,
        completed: 0,
        averageRating: '—',
        withCover: 0,
      };
    }

    const totalPages = books.reduce((sum, book) => sum + Number(book.totalPages ?? 0), 0);
    const completed = books.filter((book) => (book.currentPage ?? 0) >= Number(book.totalPages ?? 0)).length;
    const ratedBooks = books.filter((book) => Number.isFinite(Number(book.averageRating)));
    const averageRating =
      ratedBooks.length > 0
        ? (ratedBooks.reduce((sum, book) => sum + Number(book.averageRating ?? 0), 0) / ratedBooks.length).toFixed(1)
        : '—';
    const withCover = books.filter((book) => Boolean(book.coverUrl)).length;

    return {
      total: books.length,
      totalPages,
      completed,
      averageRating,
      withCover,
    };
  }, [books]);

  if (isInitializing) {
    return null;
  }

  if (!currentUser) {
    return (
      <section className="page">
        <header className="page__header">
          <h1>Biblioteca</h1>
        </header>
        <p>Carregando informações do leitor...</p>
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

  const handleUpdateProgress = async (book) => {
    const value = window.prompt(
      `Informe a nova página atual para "${book.title}" (total ${book.totalPages})`,
      String(book.currentPage ?? 0),
    );
    if (value === null) return;
    const page = Number(value);

    if (!Number.isFinite(page) || page < 0 || page > book.totalPages) {
      setFeedback('Página informada é inválida.');
      return;
    }

    await updateBookProgress(book.id, page);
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
        const results = await api.searchBooks(searchQuery.trim());
        setSearchResults(results);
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
    <section className="page">
      <section className="page-hero page-hero--soft">
        <div className="page-hero__meta">
          <span className="chip">Coleção</span>
          <h1 className="page-hero__title">Minha biblioteca</h1>
          <p className="page-hero__subtitle">
            Cadastre novos títulos, edite as informações e acompanhe o progresso de leitura com
            recomendações personalizadas.
          </p>

          <div className="metric-grid">
            <div className="metric-card">
              <span>Total de livros</span>
              <strong>{libraryStats.total}</strong>
              <small>{libraryStats.completed} concluídos</small>
            </div>
            <div className="metric-card">
              <span>Páginas catalogadas</span>
              <strong>{libraryStats.totalPages}</strong>
              <small>Soma dos volumes registrados</small>
            </div>
            <div className="metric-card">
              <span>Média de avaliações</span>
              <strong>{libraryStats.averageRating}</strong>
              <small>{books.filter((book) => book.ratingsCount).length} títulos avaliados</small>
            </div>
            <div className="metric-card">
              <span>Capas personalizadas</span>
              <strong>{libraryStats.withCover}</strong>
              <small>Livros com artes cadastradas</small>
            </div>
          </div>
        </div>

        <div className="page-hero__figure">
          <div className="vision-highlight">
            <span>Dica</span>
            <strong>Busque novas referências</strong>
            <p>
              Use a pesquisa integrada ao Google Books para preencher automaticamente título, autor e capa.
              Quanto mais precisa a catalogação, melhores as recomendações.
            </p>
          </div>
        </div>
      </section>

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
          Minha lista ({books.length})
        </button>
      </div>

      {activeTab === 'form' && (
        <section className="page-section">
          <div className="section-heading">
            <div>
              <h2>{editingBookId ? 'Editar livro' : 'Adicionar novo livro'}</h2>
              <p>Busque, preencha automaticamente e personalize sua estante.</p>
            </div>
            {editingBookId && (
              <button type="button" className="ghost-button" onClick={resetForm}>
                Cancelar edição
              </button>
            )}
          </div>

          <div className="library-search">
            <input
              type="search"
              placeholder="Buscar no Google Books (título, autor ou ISBN)"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
            <span>{searching ? 'Buscando...' : 'Digite pelo menos 3 letras para pesquisar'}</span>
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
            </div>
          </form>
        </section>
      )}

      {activeTab === 'list' && (
        <section className="page-section">
          <div className="section-heading">
            <div>
              <h2>Meus livros</h2>
              <p>Sua estante digital com todos os títulos organizados.</p>
            </div>
            <span className="chip chip--ghost">{sortedBooks.length} cadastrados</span>
          </div>
          {sortedBooks.length === 0 ? (
            <p className="muted">Nenhum livro cadastrado ainda. Comece adicionando seus títulos favoritos!</p>
          ) : (
            <ul className="library-list">
              {sortedBooks.map((book) => {
                const progress = Math.round((book.currentPage / book.totalPages) * 100) || 0;
                return (
                  <li key={book.id} className="book-card">
                    <div className="book-card__head">
                      {book.coverUrl ? (
                        <img
                          src={book.coverUrl}
                          alt={`Capa de ${book.title}`}
                          className="book-cover"
                          loading="lazy"
                        />
                      ) : (
                        <div className="book-cover book-cover--placeholder">📚</div>
                      )}
                      <div className="book-card__meta">
                        <strong>{book.title}</strong>
                        <span>{book.author}</span>
                        <small>
                          {book.genre || 'sem gênero'} • {book.language?.toUpperCase() ?? 'PT-BR'}
                        </small>
                      </div>
                    </div>
                    <div className="book-card__progress">
                      <div className="progress-bar">
                        <div className="progress-bar__fill" style={{ width: `${progress}%` }} />
                      </div>
                      <small className="progress-bar__label">
                        {book.currentPage} / {book.totalPages} páginas • {progress}%
                      </small>
                      <small className="book-card__rating">
                        Nota média: {Number(book.averageRating ?? 0).toFixed(1)} ({book.ratingsCount ?? 0})
                      </small>
                    </div>
                    <div className="book-card__actions">
                      <button type="button" className="button" onClick={() => handleUpdateProgress(book)}>
                        Atualizar progresso
                      </button>
                      <button type="button" className="ghost-button" onClick={() => handleEdit(book)}>
                        Editar
                      </button>
                      <button type="button" className="ghost-button" onClick={() => handleDelete(book.id)}>
                        Excluir
                      </button>
                      <button
                        type="button"
                        className="ghost-button"
                        onClick={async () => {
                          const value = window.prompt('Qual sua nota para este livro? (0 a 5)', '4.5');
                          if (value === null) return;
                          const numeric = Number(value);
                          if (!Number.isFinite(numeric) || numeric < 0 || numeric > 5) {
                            setFeedback('Informe uma nota entre 0 e 5.');
                            return;
                          }
                          await rateBook(book.id, { rating: numeric });
                        }}
                      >
                        Avaliar
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
    </section>
  );
}

