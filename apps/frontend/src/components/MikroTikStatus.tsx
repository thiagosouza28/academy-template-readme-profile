import { useEffect, useState } from 'react';
import { Router, Wifi, RefreshCcw, AlertTriangle } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';

interface Props {
  onSyncAll: () => void | Promise<void>;
  syncing: boolean;
  locale: 'pt' | 'en';
}

const labels = {
  pt: {
    connected: 'Conectado',
    disconnected: 'Desconectado',
    testing: 'Testando conexão...',
    lastChecked: 'Última verificação',
    test: 'Testar conexão',
    sync: 'Sincronizar ativos'
  },
  en: {
    connected: 'Connected',
    disconnected: 'Disconnected',
    testing: 'Testing connection...',
    lastChecked: 'Last checked',
    test: 'Test connection',
    sync: 'Sync active vouchers'
  }
};

type Status = 'unknown' | 'connected' | 'disconnected';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');

const withBase = (path: string) => `${API_BASE_URL}${path}`;

export const MikroTikStatus: React.FC<Props> = ({ onSyncAll, syncing, locale }) => {
  const [status, setStatus] = useState<Status>('unknown');
  const [checking, setChecking] = useState(false);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);
  const { notify } = useNotifications();
  const t = labels[locale];

  const checkStatus = async () => {
    setChecking(true);
    try {
      const response = await fetch(withBase('/api/mikrotik/test'));
      if (!response.ok) throw new Error('Falha ao testar conexão');
      const result = await response.json();
      setStatus(result.connected ? 'connected' : 'disconnected');
      notify(result.connected ? 'success' : 'error', result.message);
    } catch (error) {
      setStatus('disconnected');
      notify('error', error instanceof Error ? error.message : 'Falha na conexão com MikroTik');
    } finally {
      setChecking(false);
      setLastChecked(new Date());
    }
  };

  useEffect(() => {
    checkStatus().catch(() => undefined);
  }, []);

  return (
    <div className="backdrop-card rounded-3xl p-6 shadow-xl flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <div className="p-3 rounded-full bg-white/10">
          <Router className="h-6 w-6 text-blue-200" />
        </div>
        <div>
          <h2 className="text-lg font-semibold">MikroTik</h2>
          <p className="text-sm text-white/60">
            {status === 'connected'
              ? t.connected
              : status === 'disconnected'
              ? t.disconnected
              : t.testing}
          </p>
        </div>
        <span
          className={`ml-auto px-3 py-1 rounded-full text-xs font-medium ${
            status === 'connected'
              ? 'bg-emerald-500/20 text-emerald-200'
              : status === 'disconnected'
              ? 'bg-red-500/20 text-red-200'
              : 'bg-white/10 text-white/80'
          }`}
        >
          {status === 'connected' ? 'Online' : status === 'disconnected' ? 'Offline' : '...'}
        </span>
      </div>

      {lastChecked && (
        <div className="text-xs text-white/60">
          {t.lastChecked}:{' '}
          <span className="text-white/80">{lastChecked.toLocaleString()}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          onClick={() => checkStatus()}
          disabled={checking}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-50"
        >
          {checking ? <RefreshCcw className="h-4 w-4 animate-spin" /> : <Wifi className="h-4 w-4" />}
          {checking ? t.testing : t.test}
        </button>
        <button
          onClick={onSyncAll}
          disabled={syncing || status !== 'connected'}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 text-indigo-200 hover:bg-indigo-500/20 disabled:opacity-50"
        >
          {syncing ? <RefreshCcw className="h-4 w-4 animate-spin" /> : <AlertTriangle className="h-4 w-4" />}
          {t.sync}
        </button>
      </div>
    </div>
  );
};
