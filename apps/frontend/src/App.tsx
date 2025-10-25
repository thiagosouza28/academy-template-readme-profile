import { useState } from 'react';
import { Plus, Search, Languages } from 'lucide-react';
import { VoucherCard } from './components/VoucherCard';
import { VoucherModal } from './components/VoucherModal';
import { MikroTikStatus } from './components/MikroTikStatus';
import { useVouchers } from './hooks/useVouchers';
import { Voucher, VoucherPayload } from './types/voucher';

const translations = {
  pt: {
    title: 'Gerenciador de Vouchers',
    subtitle: 'Controle completo de acessos hotspot com sincronização MikroTik',
    searchPlaceholder: 'Buscar por Device ID ou usuário...',
    filterAll: 'Todos',
    filterActive: 'Ativos',
    filterInactive: 'Inativos',
    createVoucher: 'Novo voucher',
    noResults: 'Nenhum voucher encontrado',
    deleteConfirm: 'Tem certeza que deseja excluir este voucher?'
  },
  en: {
    title: 'Voucher Manager',
    subtitle: 'Full hotspot access control with MikroTik sync',
    searchPlaceholder: 'Search by Device ID or username...',
    filterAll: 'All',
    filterActive: 'Active',
    filterInactive: 'Inactive',
    createVoucher: 'New voucher',
    noResults: 'No vouchers found',
    deleteConfirm: 'Are you sure you want to delete this voucher?'
  }
};

type Locale = keyof typeof translations;

const gradientBackground = 'bg-[radial-gradient(circle_at_top,_rgba(76,29,149,0.6),_rgba(30,64,175,0.4),_rgba(49,46,129,0.6))]';

function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedVoucher, setSelectedVoucher] = useState<Voucher | null>(null);
  const [locale, setLocale] = useState<Locale>('pt');

  const {
    vouchers,
    counts,
    filters,
    setFilters,
    isLoading,
    isFetching,
    error,
    createVoucher,
    updateVoucher,
    deleteVoucher,
    toggleStatus,
    syncVoucher,
    syncAll
  } = useVouchers(locale);

  const t = translations[locale];

  const openModal = (voucher?: Voucher) => {
    setSelectedVoucher(voucher ?? null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedVoucher(null);
  };

  const handleSubmit = async (payload: VoucherPayload) => {
    if (selectedVoucher) {
      await updateVoucher.mutateAsync({ id: selectedVoucher.id, payload });
    } else {
      await createVoucher.mutateAsync(payload);
    }
  };

  const handleDelete = async (voucher: Voucher) => {
    if (confirm(translations[locale].deleteConfirm)) {
      await deleteVoucher.mutateAsync(voucher.id);
    }
  };

  const stats = [
    { label: 'Total', value: counts.total },
    { label: locale === 'pt' ? 'Ativos' : 'Active', value: counts.active },
    { label: locale === 'pt' ? 'Inativos' : 'Inactive', value: counts.inactive }
  ];

  return (
    <div className={`min-h-screen ${gradientBackground} text-white pb-12`}>
      <header className="max-w-6xl mx-auto px-4 pt-12 pb-8">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <h1 className="text-3xl md:text-4xl font-semibold drop-shadow-lg">{t.title}</h1>
              <button
                className="flex items-center gap-2 px-3 py-2 rounded-full bg-white/10 hover:bg-white/20"
                onClick={() => setLocale((prev) => (prev === 'pt' ? 'en' : 'pt'))}
              >
                <Languages className="h-4 w-4" /> {locale === 'pt' ? 'EN' : 'PT'}
              </button>
            </div>
            <p className="text-white/70 max-w-xl">{t.subtitle}</p>
          </div>
          <MikroTikStatus onSyncAll={() => syncAll.mutate()} syncing={syncAll.isPending} locale={locale} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
          {stats.map((stat) => (
            <div key={stat.label} className="backdrop-card rounded-3xl p-6 shadow-lg">
              <p className="text-sm text-white/60">{stat.label}</p>
              <p className="mt-2 text-3xl font-semibold">{stat.value}</p>
            </div>
          ))}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4">
        <div className="backdrop-card rounded-3xl p-6 shadow-2xl">
          <div className="flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
            <div className="flex-1 flex items-center gap-3 bg-white/10 rounded-full px-4 py-2">
              <Search className="h-5 w-5 text-white/60" />
              <input
                className="bg-transparent flex-1 text-sm focus:outline-none"
                placeholder={t.searchPlaceholder}
                value={filters.search}
                onChange={(event) => setFilters((prev) => ({ ...prev, search: event.target.value }))}
              />
              {isFetching && <span className="text-xs text-white/60 animate-pulse">Atualizando...</span>}
            </div>
            <div className="flex items-center gap-2 bg-white/10 rounded-full px-2 py-2">
              {(['all', 'active', 'inactive'] as const).map((status) => (
                <button
                  key={status}
                  onClick={() => setFilters((prev) => ({ ...prev, status }))}
                  className={`px-4 py-2 rounded-full text-sm transition ${
                    filters.status === status ? 'bg-indigo-500 text-white' : 'text-white/70'
                  }`}
                >
                  {status === 'all'
                    ? t.filterAll
                    : status === 'active'
                    ? t.filterActive
                    : t.filterInactive}
                </button>
              ))}
            </div>
            <button
              onClick={() => openModal()}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-semibold"
            >
              <Plus className="h-4 w-4" /> {t.createVoucher}
            </button>
          </div>

          {error && (
            <div className="mb-6 rounded-2xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-red-100">
              {error.message}
            </div>
          )}

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {isLoading ? (
              <div className="col-span-full flex justify-center py-12">
                <div className="h-10 w-10 border-4 border-white/20 border-t-white rounded-full animate-spin" />
              </div>
            ) : vouchers.length ? (
              vouchers.map((voucher) => (
                <VoucherCard
                  key={voucher.id}
                  voucher={voucher}
                  onEdit={openModal}
                  onDelete={handleDelete}
                  onToggleStatus={(value) => toggleStatus.mutate({ id: value.id, is_active: !value.is_active })}
                  onSync={(value) => syncVoucher.mutate(value.id)}
                  isSyncing={
                    syncVoucher.isPending && (syncVoucher.variables as number | undefined) === voucher.id
                  }
                  locale={locale}
                />
              ))
            ) : (
              <div className="col-span-full text-center text-white/60 py-12">{t.noResults}</div>
            )}
          </div>
        </div>
      </main>

      <VoucherModal
        open={isModalOpen}
        onClose={closeModal}
        voucher={selectedVoucher ?? undefined}
        onSubmit={async (payload) => handleSubmit(payload)}
        loading={createVoucher.isPending || updateVoucher.isPending}
        locale={locale}
      />
    </div>
  );
}

export default App;
