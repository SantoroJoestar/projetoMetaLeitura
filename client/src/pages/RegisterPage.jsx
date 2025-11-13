import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext.jsx';

export function RegisterPage() {
  const navigate = useNavigate();
  const { registerUser } = useApp();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    preferredGenres: '',
  });
  const [localError, setLocalError] = useState(null);

  const benefits = useMemo(
    () => [
      { label: 'Comunidades temáticas', value: '120+', helper: 'Clubes ativos para ler em grupo' },
      { label: 'Conquistas exclusivas', value: '50', helper: 'Emojis desbloqueáveis na jornada' },
    ],
    [],
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((state) => ({ ...state, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLocalError(null);

    if (form.password !== form.confirmPassword) {
      setLocalError('As senhas digitadas não conferem.');
      return;
    }

    const preferredGenres = form.preferredGenres
      .split(',')
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);

    try {
      await registerUser({
        name: form.name,
        email: form.email,
        password: form.password,
        preferredGenres,
      });

      setForm({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        preferredGenres: '',
      });

      navigate('/perfil', { replace: true });
    } catch (error) {
      // feedback global já exibido pelo contexto
    }
  };

  return (
    <section className="page">
      <section className="page-hero">
        <div className="page-hero__meta">
          <span className="chip">Cadastro</span>
          <h1 className="page-hero__title">Crie a sua conta</h1>
          <p className="page-hero__subtitle">
            Registre metas, acompanhe sessões, participe de comunidades e receba recomendações
            personalizadas.
          </p>

          <div className="metric-grid">
            {benefits.map((item) => (
              <div key={item.label} className="metric-card">
                <span>{item.label}</span>
                <strong>{item.value}</strong>
                <small>{item.helper}</small>
              </div>
            ))}
          </div>
        </div>

        <div className="page-hero__figure" aria-hidden="true" />
      </section>

      <article className="card auth-card">
        <div className="card__header">
          <div>
            <span className="subheading">Bem-vindo(a)</span>
            <h2>Complete seus dados</h2>
          </div>
        </div>

        <form className="form form--stacked" onSubmit={handleSubmit}>
          <label>
            Nome
            <input type="text" name="name" value={form.name} onChange={handleChange} required />
          </label>

          <label>
            E-mail
            <input type="email" name="email" value={form.email} onChange={handleChange} required />
          </label>

          <div className="form__row">
            <label>
              Senha
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                required
                minLength={6}
              />
            </label>

            <label>
              Confirmar senha
              <input
                type="password"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                required
                minLength={6}
              />
            </label>
          </div>

          <label>
            Gêneros preferidos (separados por vírgula)
            <input
              type="text"
              name="preferredGenres"
              value={form.preferredGenres}
              onChange={handleChange}
              placeholder="fantasia, romance, suspense"
            />
          </label>

          {localError && <span className="form__error">{localError}</span>}

          <button type="submit" className="button">
            Criar conta
          </button>
        </form>

        <p className="auth-helper">
          Já tem conta? <Link to="/login">Entre aqui</Link>.
        </p>
      </article>
    </section>
  );
}

