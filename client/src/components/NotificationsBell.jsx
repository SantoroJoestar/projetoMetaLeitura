import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../contexts/AppContext.jsx';

export function NotificationsBell() {
  const {
    notifications,
    unreadNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    refreshNotifications,
  } = useApp();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;

    refreshNotifications();

    return undefined;
  }, [isOpen, refreshNotifications]);

  const sortedNotifications = useMemo(() => {
    return [...notifications].sort((a, b) => {
      const dateA = new Date(a.createdAt ?? 0).getTime();
      const dateB = new Date(b.createdAt ?? 0).getTime();
      return dateB - dateA;
    });
  }, [notifications]);

  const handleToggle = () => {
    setIsOpen((state) => !state);
  };

  const handleMarkAll = async () => {
    await markAllNotificationsRead();
  };

  const handleMarkRead = async (notificationId, read) => {
    await markNotificationRead(notificationId, read);
  };

  return (
    <div className="notifications">
      <button
        type="button"
        className="notifications__bell"
        onClick={handleToggle}
        aria-label="Notificações"
      >
        🔔
        {unreadNotifications > 0 && <span className="notifications__badge">{unreadNotifications}</span>}
      </button>

      {isOpen && (
        <div className="notifications__panel">
          <header className="notifications__header">
            <h3>Notificações</h3>
            <button type="button" onClick={handleMarkAll} className="button--ghost">
              Marcar todas como lidas
            </button>
          </header>

          {sortedNotifications.length === 0 ? (
            <p className="notifications__empty">Você está em dia. Nenhuma notificação no momento.</p>
          ) : (
            <ul className="notifications__list">
              {sortedNotifications.map((notification) => (
                <li
                  key={notification.id}
                  className={
                    notification.readAt
                      ? 'notifications__item notifications__item--read'
                      : 'notifications__item'
                  }
                >
                  <div className="notifications__item-content">
                    <strong>{notification.title}</strong>
                    <span>{notification.message}</span>
                    <small>
                      {new Date(notification.createdAt ?? Date.now()).toLocaleString('pt-BR', {
                        hour: '2-digit',
                        minute: '2-digit',
                        day: '2-digit',
                        month: '2-digit',
                      })}
                    </small>
                  </div>
                  <div className="notifications__item-actions">
                    <button
                      type="button"
                      onClick={() => handleMarkRead(notification.id, !notification.readAt)}
                    >
                      {notification.readAt ? 'Marcar como não lida' : 'Marcar como lida'}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}


