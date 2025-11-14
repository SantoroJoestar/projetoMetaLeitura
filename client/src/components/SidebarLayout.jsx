import { useMemo } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext.jsx';
import { NotificationsBell } from './NotificationsBell.jsx';

const navigationPrimary = [
  { to: '/perfil', label: 'Perfil', icon: '👤' },
  { to: '/resenhas', label: 'Início', icon: '🏠' },
  { to: '/biblioteca', label: 'Biblioteca', icon: '📚' },
  { to: '/metas', label: 'Metas', icon: '🎯' },
  { to: '/sessoes', label: 'Sessões', icon: '⏱️' },
  { to: '/comunidades', label: 'Comunidades', icon: '👥' },
  { to: '/chat', label: 'Chat', icon: '💬' },
];

const navigationSecondary = [
  { to: '/conquistas', label: 'Conquistas', icon: '🏆' },
  { to: '/estatisticas', label: 'Estatísticas', icon: '📊' },
  { to: '/humor', label: 'Humor de leitura', icon: '🌤️' },
];

export function SidebarLayout() {
  const {
    currentUser,
    feedback,
    setFeedback,
    signOut,
    notifications,
    chatUnreadTotal,
    theme,
    toggleTheme,
    dailySuggestion,
    showDailySuggestion,
    dismissDailySuggestion,
  } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const userName = currentUser?.name ?? 'Leitor convidado';
  const firstName = useMemo(() => userName.split(' ').filter(Boolean)[0] ?? userName, [userName]);
  const userAvatar = userName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((name) => name[0]?.toUpperCase())
    .join('');

  const notificationCount = chatUnreadTotal ?? 0;

  const handleGoToProfile = () => {
    navigate('/perfil');
  };

  const handleBrandKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleGoToProfile();
    }
  };

  const isAdmin = currentUser?.role === 'admin';

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <div
          className="sidebar-brand sidebar-brand--button"
          role="button"
          tabIndex={0}
          onClick={handleGoToProfile}
          onKeyDown={handleBrandKeyDown}
        >
          <span className="sidebar-brand__logo">📚</span>
          <div>
            <strong>Olá, {firstName}</strong>
            <small>Ver perfil</small>
            {isAdmin && <span className="app-badge app-badge--admin">Admin</span>}
          </div>
        </div>

        <nav className="sidebar-menu">
          {navigationPrimary.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                isActive ? 'sidebar-link sidebar-link--active' : 'sidebar-link'
              }
            >
              <span className="sidebar-link__icon">{item.icon}</span>
              <span>{item.label}</span>
              {item.to === '/chat' && notificationCount > 0 ? (
                <span className="sidebar-link__badge">{notificationCount}</span>
              ) : null}
            </NavLink>
          ))}
        </nav>

        <nav className="sidebar-menu sidebar-menu--secondary">
          <p className="sidebar-section__title">Explorar</p>
          {navigationSecondary.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                isActive ? 'sidebar-link sidebar-link--active' : 'sidebar-link'
              }
            >
              <span className="sidebar-link__icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <button type="button" className="sidebar-signout" onClick={signOut}>
          Sair da conta
        </button>
      </aside>

      <div className="app-main">
        <header className="app-header">
          <div className="app-header__search">
            <span className="app-header__search-icon">🔍</span>
            <input type="search" placeholder="Buscar livros, autores ou amigos" />
          </div>

          <div className="app-header__greeting">
            <span>Olá,</span>
            <button type="button" onClick={handleGoToProfile}>
              {firstName}
            </button>
            {isAdmin && <span className="app-badge app-badge--admin">Admin</span>}
          </div>

          <div className="app-header__actions">
            <button
              type="button"
              className="app-header__button"
              aria-label="Mensagens"
              onClick={() => navigate('/chat')}
            >
              💬
            </button>
            <NotificationsBell />
            <button
              type="button"
              className="app-header__button"
              aria-label="Alternar tema"
              onClick={toggleTheme}
            >
              {theme === 'dark' ? '🌙' : '☀️'}
            </button>
            <button
              type="button"
              className="app-header__profile"
              aria-label="Abrir perfil"
              onClick={handleGoToProfile}
            >
              <span>{userAvatar || 'ML'}</span>
            </button>
          </div>
        </header>

        <main className="app-content">
          <div key={location.pathname} className="page-transition">
            <Outlet />
          </div>
        </main>

        {feedback && (
          <div className="app-feedback" role="status">
            <span>{feedback}</span>
            <button type="button" onClick={() => setFeedback(null)}>
              ×
            </button>
          </div>
        )}
      </div>

      {showDailySuggestion && dailySuggestion ? (
        <div className="app-modal" role="dialog" aria-labelledby="daily-suggestion-title">
          <div className="app-modal__overlay" onClick={dismissDailySuggestion} />
          <div className="app-modal__content">
            <header className="app-modal__header">
              <div>
                <span className="chip chip--ghost">Sugestão do dia</span>
                <h3 id="daily-suggestion-title">{dailySuggestion.title}</h3>
                <small>{dailySuggestion.author}</small>
              </div>
              <button type="button" className="ghost-button ghost-button--tiny" onClick={dismissDailySuggestion}>
                Fechar
              </button>
            </header>
            <div className="app-modal__body">
              {dailySuggestion.coverUrl ? (
                <img src={dailySuggestion.coverUrl} alt={`Capa de ${dailySuggestion.title}`} />
              ) : (
                <div className="app-modal__placeholder">📚</div>
              )}
              <p>{dailySuggestion.reason}</p>
              <blockquote>{dailySuggestion.quote}</blockquote>
            </div>
            <footer className="app-modal__footer">
              <button
                type="button"
                className="button"
                onClick={() => {
                  dismissDailySuggestion();
                  navigate('/biblioteca');
                }}
              >
                Ver na minha biblioteca
              </button>
            </footer>
          </div>
        </div>
      ) : null}
    </div>
  );
}

