import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

interface Notification {
  id: number;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface NotificationContextValue {
  notifications: Notification[];
  notify: (type: Notification['type'], message: string) => void;
  dismiss: (id: number) => void;
}

const NotificationContext = createContext<NotificationContextValue | undefined>(undefined);

export const NotificationProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const dismiss = useCallback((id: number) => {
    setNotifications((prev) => prev.filter((notification) => notification.id !== id));
  }, []);

  const notify = useCallback((type: Notification['type'], message: string) => {
    setNotifications((prev) => {
      const next = [...prev, { id: Date.now(), type, message }];
      return next.slice(-5);
    });
  }, []);

  const value = useMemo(
    () => ({ notifications, notify, dismiss }),
    [notifications, notify, dismiss]
  );

  useEffect(() => {
    if (!notifications.length) return;
    const timers = notifications.map((notification) =>
      setTimeout(() => dismiss(notification.id), 5000)
    );
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
    };
  }, [notifications, dismiss]);

  return (
    <NotificationContext.Provider value={value}>
      {children}
      <div className="fixed top-4 right-4 space-y-3 z-50">
        {notifications.map((notification) => (
          <div
            key={notification.id}
            className={`backdrop-card rounded-xl px-4 py-3 shadow-xl transition-all border-l-4 ${
              notification.type === 'success'
                ? 'border-green-400 text-green-200'
                : notification.type === 'error'
                ? 'border-red-400 text-red-200'
                : 'border-blue-400 text-blue-200'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <span>{notification.message}</span>
              <button
                className="text-xs text-white/70 hover:text-white"
                onClick={() => dismiss(notification.id)}
              >
                ×
              </button>
            </div>
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
};

export const useNotifications = (): NotificationContextValue => {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return ctx;
};
