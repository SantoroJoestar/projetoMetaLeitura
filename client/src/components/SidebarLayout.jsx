import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useApp } from '../contexts/AppContext.jsx';
import { NotificationsBell } from './NotificationsBell.jsx';

const menuItems = [
  { to: '/perfil', label: 'Perfil' },
  { to: '/biblioteca', label: 'Biblioteca' },
  { to: '/metas', label: 'Metas' },
  { to: '/sessoes', label: 'Sessões' },
  { to: '/estatisticas', label: 'Estatísticas' },
  { to: '/conquistas', label: 'Conquistas' },
  { to: '/conquistas/todas', label: 'Todas as conquistas' },
  { to: '/resenhas', label: 'Publicações' },
  { to: '/comunidades', label: 'Comunidades' },
  { to: '/chat', label: 'Chat' },
  { to: '/humor', label: 'Como está se sentindo?' },
];

export function SidebarLayout() {
  const { currentUser, feedback, setFeedback, signOut, theme, toggleTheme } = useApp();
  const location = useLocation();

  const userName = currentUser?.name ?? 'Leitor convidado';
  const userEmail = currentUser?.email ?? 'Faça login para personalizar';
  const initials =
    userName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || 'ML';

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar__head">
          <div className="sidebar__brand">
            <span>Meta de Leitura</span>
            <span>Painel</span>
          </div>
          <button
            type="button"
            className="theme-switch"
            aria-label={`Ativar modo ${theme === 'light' ? 'escuro' : 'claro'}`}
            onClick={toggleTheme}
          >
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
        </div>

        <div className="sidebar__user-card">
          <div className="sidebar__user-avatar" aria-hidden="true">
            {initials}
          </div>
          <div className="sidebar__user-info">
            <strong>{userName}</strong>
            <small>{userEmail}</small>
          </div>
        </div>

        <nav className="sidebar__nav">
          {menuItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => (isActive ? 'navlink navlink--active' : 'navlink')}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__support">
          <strong>Precisa de ajuda?</strong>
          <p>Nossa equipe está pronta para apoiar sua jornada de leitura.</p>
          <button type="button" className="sidebar__support-button">
            Abrir suporte
          </button>
        </div>

        <button type="button" className="sidebar__signout" onClick={signOut}>
          Sair
        </button>
      </aside>

      <main className="main">
        <div className="main__topbar">
          <NotificationsBell />
        </div>

        {feedback && (
          <div className="feedback" role="status">
            <span>{feedback}</span>
            <button type="button" onClick={() => setFeedback(null)}>
              ×
            </button>
          </div>
        )}

        <div className="main__content">
          <div key={location.pathname} className="page-transition">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
}

