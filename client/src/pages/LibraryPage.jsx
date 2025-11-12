import { useState } from 'react';
import { useApp } from '../contexts/AppContext.jsx';

const initialFormState = {
  title: '',
  author: '',
  totalPages: '',
  genre: '',
  language: 'pt-BR',
  coverUrl: '',
};

export function LibraryPage() {
  const { currentUser, books, createBook, updateBookProgress, isInitializing } = useApp();
  const [form, setForm] = useState(initialFormState);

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

  const handleSubmit = async (event) => {
    event.preventDefault();
    await createBook({
      title: form.title,
      author: form.author,
      totalPages: Number(form.totalPages),
      genre: form.genre || 'geral',
      language: form.language || 'pt-BR',
      coverUrl: form.coverUrl || null,
    });
    setForm(initialFormState);
  };

  const handleUpdateProgress = async (bookId) => {
    const value = window.prompt('Informe a nova página atual:');
    const page = Number(value);

    if (Number.isNaN(page)) {
      return;
    }

    await updateBookProgress(bookId, page);
  };

  return (
    <section className="page">
      <header className="page__header">
        <h1>Biblioteca</h1>
        <p>Cadastre livros e acompanhe o progresso de leitura.</p>
      </header>

      <div className="grid">
        <article className="card">
          <h2>Adicionar livro</h2>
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

            <button type="submit">Salvar livro</button>
          </form>
        </article>

        <article className="card">
          <h2>Livros cadastrados</h2>
          {books.length === 0 ? (
            <p>Nenhum livro cadastrado ainda.</p>
          ) : (
            <ul className="list">
              {books.map((book) => {
                const progress = Math.round((book.currentPage / book.totalPages) * 100) || 0;
                return (
                  <li key={book.id} className="list__item">
                    <div>
                      <strong>{book.title}</strong>
                      <span>{book.author}</span>
                      <small>
                        {book.currentPage} / {book.totalPages} páginas — {progress}%
                      </small>
                    </div>
                    <button type="button" onClick={() => handleUpdateProgress(book.id)}>
                      Atualizar progresso
                    </button>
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


