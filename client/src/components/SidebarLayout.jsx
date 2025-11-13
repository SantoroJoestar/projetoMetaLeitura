import { NavLink, Outlet } from 'react-router-dom';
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
  const { currentUser, feedback, setFeedback, signOut } = useApp();

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar__brand">
          <span>Meta de Leitura</span>
        </div>

        {currentUser ? (
          <div className="sidebar__user">
            <p>Logado como</p>
            <strong>{currentUser.name}</strong>
            <small>{currentUser.email}</small>
          </div>
        ) : (
          <div className="sidebar__user sidebar__user--empty">
            <p>Nenhum leitor selecionado</p>
            <small>Use Login para escolher</small>
          </div>
        )}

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
          <button type="button" className="navlink navlink--action" onClick={signOut}>
            Sair
          </button>
        </nav>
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
          <Outlet />
        </div>
      </main>

    </div>
  );
}

