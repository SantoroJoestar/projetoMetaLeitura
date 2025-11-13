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
      <header className="page__header">
        <h1>Biblioteca</h1>
        <p>Gerencie seus livros, edite detalhes e acompanhe o progresso de leitura.</p>
      </header>

      <div className="tabs">
        <button
          type="button"
          className={activeTab === 'form' ? 'tab tab--active' : 'tab'}
          onClick={() => setActiveTab('form')}
        >
          {editingBookId ? 'Editar livro' : 'Adicionar livro'}
        </button>
        <button
          type="button"
          className={activeTab === 'list' ? 'tab tab--active' : 'tab'}
          onClick={() => setActiveTab('list')}
        >
          Minha lista ({books.length})
        </button>
      </div>

      {activeTab === 'form' && (
        <article className="card">
          <h2>{editingBookId ? 'Editar livro' : 'Adicionar novo livro'}</h2>

          <div className="form-inline">
            <input
              type="search"
              placeholder="Busque por título ou autor (Google Books)"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
            <span className="search-hint">{searching ? 'Buscando...' : 'Digite pelo menos 3 letras'}</span>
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
                        <small>{result.pageCount} páginas • {result.language?.toUpperCase()}</small>
                      ) : (
                        <small>Idioma: {result.language?.toUpperCase() ?? 'N/A'}</small>
                      )}
                    </div>
                    </div>
                    <button type="button" onClick={() => handleSelectSuggestion(result)}>
                      usar dados
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <form className="form" onSubmit={handleSubmit}>
            <label>
              Título
              <input
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Autor
              <input
                type="text"
                name="author"
                value={form.author}
                onChange={handleChange}
                required
              />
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
                <input
                  type="text"
                  name="language"
                  value={form.language}
                  onChange={handleChange}
                />
              </label>

              <label>
                Capa (URL)
                <input
                  type="url"
                  name="coverUrl"
                  value={form.coverUrl}
                  onChange={handleChange}
                />
              </label>
            </div>

            <div className="form__actions">
              <button type="submit">{editingBookId ? 'Salvar alterações' : 'Cadastrar livro'}</button>
              {editingBookId && (
                <button type="button" className="button--ghost" onClick={resetForm}>
                  Cancelar edição
                </button>
              )}
            </div>
          </form>
        </article>
      )}

      {activeTab === 'list' && (
        <article className="card">
          <h2>Meus livros</h2>
          {sortedBooks.length === 0 ? (
            <p>Nenhum livro cadastrado ainda. Comece adicionando seus títulos favoritos!</p>
          ) : (
            <ul className="list">
              {sortedBooks.map((book) => {
                const progress = Math.round((book.currentPage / book.totalPages) * 100) || 0;
                return (
                  <li key={book.id} className="list__item list__item--stacked">
                    <div>
                      <div className="book-item">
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
                      <strong>{book.title}</strong>
                      <span>{book.author}</span>
                      </div>
                      <small>
                        {book.currentPage} / {book.totalPages} páginas — {progress}% •{' '}
                        {book.genre || 'sem gênero'} • {book.language?.toUpperCase() ?? 'PT-BR'}
                      </small>
                      <small>
                        Nota média: {Number(book.averageRating ?? 0).toFixed(1)} ({book.ratingsCount ?? 0})
                      </small>
                    </div>
                    <div className="list__actions">
                      <button type="button" onClick={() => handleUpdateProgress(book)}>
                        Atualizar progresso
                      </button>
                      <button type="button" onClick={() => handleEdit(book)}>
                        Editar
                      </button>
                      <button type="button" onClick={() => handleDelete(book.id)}>
                        Excluir
                      </button>
                      <button
                        type="button"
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
                        Avaliar livro
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </article>
      )}
    </section>
  );
}

