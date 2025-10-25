import { Wifi, Edit, Trash2, RefreshCcw, Shield, Eye, EyeOff } from 'lucide-react';
import { Voucher } from '../types/voucher';
import { formatBytes, formatDuration } from '../utils/format';
import { useState } from 'react';

interface Props {
  voucher: Voucher;
  onEdit: (voucher: Voucher) => void;
  onDelete: (voucher: Voucher) => void;
  onToggleStatus: (voucher: Voucher) => void;
  onSync: (voucher: Voucher) => void;
  isSyncing?: boolean;
  locale: 'pt' | 'en';
}

const labels = {
  pt: {
    password: 'Senha',
    data: 'Dados',
    duration: 'Duração',
    updatedAt: 'Atualizado',
    edit: 'Editar',
    remove: 'Excluir',
    sync: 'Sincronizar',
    active: 'Ativo',
    inactive: 'Inativo',
    allowed: 'Permitido',
    blocked: 'Bloqueado'
  },
  en: {
    password: 'Password',
    data: 'Data',
    duration: 'Duration',
    updatedAt: 'Updated',
    edit: 'Edit',
    remove: 'Delete',
    sync: 'Sync',
    active: 'Active',
    inactive: 'Inactive',
    allowed: 'Allowed',
    blocked: 'Blocked'
  }
};

export const VoucherCard: React.FC<Props> = ({
  voucher,
  onEdit,
  onDelete,
  onToggleStatus,
  onSync,
  isSyncing,
  locale
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const t = labels[locale];

  return (
    <div className="backdrop-card rounded-3xl p-6 flex flex-col gap-4 shadow-lg">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-full bg-white/10 text-indigo-200">
            <Wifi className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">{voucher.device_id}</h3>
            {voucher.username && <p className="text-sm text-white/70">{voucher.username}</p>}
          </div>
        </div>
        <button
          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
            voucher.is_active
              ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/50'
              : 'bg-zinc-500/20 text-zinc-200 border border-zinc-400/50'
          }`}
          onClick={() => onToggleStatus(voucher)}
        >
          {voucher.is_active ? t.active : t.inactive}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <p className="text-xs uppercase tracking-wide text-white/60">{t.password}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="font-mono text-base select-all">
              {showPassword ? voucher.password : '•'.repeat(voucher.password.length)}
            </span>
            <button
              className="text-white/70 hover:text-white"
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-white/60">{t.data}</p>
          <p className="mt-1 text-base">{formatBytes(voucher.dataLimitBytes)}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-white/60">{t.duration}</p>
          <p className="mt-1 text-base">{formatDuration(voucher.durationSeconds)}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-white/60">{t.updatedAt}</p>
          <p className="mt-1 text-base">{new Date(voucher.updated_at).toLocaleString()}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-white/10">
        <button
          onClick={() => onEdit(voucher)}
          className="flex items-center gap-2 px-3 py-2 rounded-full bg-white/10 hover:bg-white/20 transition"
        >
          <Edit className="h-4 w-4" /> {t.edit}
        </button>
        <button
          onClick={() => onDelete(voucher)}
          className="flex items-center gap-2 px-3 py-2 rounded-full bg-red-500/10 text-red-200 hover:bg-red-500/20 transition"
        >
          <Trash2 className="h-4 w-4" /> {t.remove}
        </button>
        <button
          onClick={() => onSync(voucher)}
          className="flex items-center gap-2 px-3 py-2 rounded-full bg-indigo-500/10 text-indigo-200 hover:bg-indigo-500/20 transition"
        >
          <RefreshCcw className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} /> {t.sync}
        </button>
        <div className="ml-auto flex items-center gap-2 text-sm text-white/70">
          <Shield className={`h-4 w-4 ${voucher.is_active ? 'text-emerald-300' : 'text-zinc-300'}`} />
          {voucher.is_active ? t.allowed : t.blocked}
        </div>
      </div>
    </div>
  );
};
