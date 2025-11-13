import { useEffect, useMemo, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../contexts/AppContext.jsx';

export function LoginPage() {
  const navigate = useNavigate();
  const { signIn, isAuthenticated, isInitializing } = useApp();
  const [credentials, setCredentials] = useState({
    email: '',
    password: '',
  });

  const highlights = useMemo(
    () => [
      { label: 'Leitores conectados', value: '15k+', helper: 'Comunidade ativa diariamente' },
      { label: 'Metas cumpridas', value: '82%', helper: 'Usuários batem objetivos com o painel' },
    ],
    [],
  );

  if (isInitializing) {
    return null;
  }

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/perfil', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setCredentials((state) => ({ ...state, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      await signIn(credentials);
      navigate('/perfil', { replace: true });
    } catch (error) {
      // feedback global já tratado no contexto
    }
  };

  return (
    <section className="page">
      <section className="page-hero">
        <div className="page-hero__meta">
          <span className="chip">Acesso</span>
          <h1 className="page-hero__title">Entre para continuar</h1>
          <p className="page-hero__subtitle">
            Retome sua jornada de leitura, acompanhe metas e participe das comunidades com um único
            painel.
          </p>

          <div className="metric-grid">
            {highlights.map((item) => (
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
            <span className="subheading">Conta Meta de Leitura</span>
            <h2>Faça login</h2>
          </div>
        </div>

        <form className="form form--stacked" onSubmit={handleSubmit}>
          <label>
            E-mail
            <input
              type="email"
              name="email"
              value={credentials.email}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Senha
            <input
              type="password"
              name="password"
              value={credentials.password}
              onChange={handleChange}
              required
              minLength={6}
            />
          </label>

          <button type="submit" className="button">
            Entrar
          </button>
        </form>

        <p className="auth-helper">
          Ainda não tem conta? <Link to="/cadastro">Cadastre-se aqui</Link>.
        </p>
      </article>
    </section>
  );
}

