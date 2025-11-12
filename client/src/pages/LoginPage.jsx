import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../contexts/AppContext.jsx';

export function LoginPage() {
  const navigate = useNavigate();
  const { signIn, isAuthenticated, isInitializing } = useApp();
  const [credentials, setCredentials] = useState({
    email: '',
    password: '',
  });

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
      <header className="page__header">
        <h1>Entrar</h1>
        <p>Acesse sua conta para continuar acompanhando o seu progresso de leitura.</p>
      </header>

      <form className="form" onSubmit={handleSubmit}>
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

        <button type="submit">Entrar</button>
      </form>

      <p className="auth-helper">
        Ainda não tem conta? <Link to="/cadastro">Cadastre-se aqui</Link>.
      </p>
    </section>
  );
}

