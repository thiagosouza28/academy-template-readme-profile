import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, useMemo } from 'react';
import { VoucherPayload, VoucherResponse } from '../types/voucher';
import { useNotifications } from '../context/NotificationContext';

interface Filters {
  search: string;
  status: 'all' | 'active' | 'inactive';
}

const messages = {
  pt: {
    loadError: 'Falha ao carregar vouchers',
    createSuccess: 'Voucher criado com sucesso',
    createError: 'Erro ao criar voucher',
    updateSuccess: 'Voucher atualizado com sucesso',
    updateError: 'Erro ao atualizar voucher',
    deleteSuccess: 'Voucher excluído com sucesso',
    deleteError: 'Erro ao excluir voucher',
    statusSuccess: 'Status atualizado',
    statusError: 'Erro ao atualizar status',
    syncSuccess: 'Voucher sincronizado com MikroTik',
    syncError: 'Erro ao sincronizar voucher',
    syncAllSuccess: 'Vouchers sincronizados com MikroTik',
    syncAllError: 'Erro ao sincronizar vouchers'
  },
  en: {
    loadError: 'Failed to load vouchers',
    createSuccess: 'Voucher created successfully',
    createError: 'Error creating voucher',
    updateSuccess: 'Voucher updated successfully',
    updateError: 'Error updating voucher',
    deleteSuccess: 'Voucher deleted successfully',
    deleteError: 'Error deleting voucher',
    statusSuccess: 'Status updated',
    statusError: 'Error updating status',
    syncSuccess: 'Voucher synced with MikroTik',
    syncError: 'Error syncing voucher',
    syncAllSuccess: 'Active vouchers synced with MikroTik',
    syncAllError: 'Error syncing vouchers'
  }
};

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');

const withBase = (path: string) => `${API_BASE_URL}${path}`;

const fetchVouchers = async (filters: Filters, locale: 'pt' | 'en'): Promise<VoucherResponse> => {
  const params = new URLSearchParams();
  if (filters.search) params.set('q', filters.search);
  if (filters.status !== 'all') params.set('status', filters.status);
  const response = await fetch(withBase(`/api/vouchers?${params.toString()}`));
  if (!response.ok) {
    throw new Error(messages[locale].loadError);
  }
  return response.json();
};

export const useVouchers = (locale: 'pt' | 'en' = 'pt') => {
  const queryClient = useQueryClient();
  const { notify } = useNotifications();
  const [filters, setFilters] = useState<Filters>({ search: '', status: 'all' });
  const t = messages[locale];

  const query = useQuery({
    queryKey: ['vouchers', filters, locale],
    queryFn: () => fetchVouchers(filters, locale)
  });

  const createVoucher = useMutation({
    mutationFn: async (payload: VoucherPayload) => {
      const response = await fetch(withBase('/api/vouchers'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error ?? t.createError);
      }
      return response.json();
    },
    onSuccess: () => {
      notify('success', t.createSuccess);
      queryClient.invalidateQueries({ queryKey: ['vouchers'] });
    },
    onError: (error: Error) => notify('error', error.message)
  });

  const updateVoucher = useMutation({
    mutationFn: async ({ id, payload }: { id: number; payload: VoucherPayload }) => {
      const response = await fetch(withBase(`/api/vouchers/${id}`), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error ?? t.updateError);
      }
      return response.json();
    },
    onSuccess: () => {
      notify('success', t.updateSuccess);
      queryClient.invalidateQueries({ queryKey: ['vouchers'] });
    },
    onError: (error: Error) => notify('error', error.message)
  });

  const deleteVoucher = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(withBase(`/api/vouchers/${id}`), {
        method: 'DELETE'
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error ?? t.deleteError);
      }
      return response.json();
    },
    onSuccess: () => {
      notify('success', t.deleteSuccess);
      queryClient.invalidateQueries({ queryKey: ['vouchers'] });
    },
    onError: (error: Error) => notify('error', error.message)
  });

  const toggleStatus = useMutation({
    mutationFn: async ({ id, is_active }: { id: number; is_active: boolean }) => {
      const response = await fetch(withBase(`/api/vouchers/${id}`), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active })
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error ?? t.statusError);
      }
      return response.json();
    },
    onSuccess: () => {
      notify('success', t.statusSuccess);
      queryClient.invalidateQueries({ queryKey: ['vouchers'] });
    },
    onError: (error: Error) => notify('error', error.message)
  });

  const syncVoucher = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(withBase(`/api/vouchers/${id}/sync`), { method: 'POST' });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error ?? t.syncError);
      }
      return response.json();
    },
    onSuccess: () => notify('success', t.syncSuccess),
    onError: (error: Error) => notify('error', error.message)
  });

  const syncAll = useMutation({
    mutationFn: async () => {
      const response = await fetch(withBase('/api/vouchers/sync-all'), { method: 'POST' });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error ?? t.syncAllError);
      }
      return response.json();
    },
    onSuccess: () => notify('success', t.syncAllSuccess),
    onError: (error: Error) => notify('error', error.message)
  });

  const vouchers = useMemo(() => query.data?.vouchers ?? [], [query.data]);
  const counts = useMemo(
    () =>
      query.data?.counts ?? {
        total: 0,
        active: 0,
        inactive: 0
      },
    [query.data]
  );

  return {
    vouchers,
    counts,
    filters,
    setFilters,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: (query.error as Error | null) ?? null,
    createVoucher,
    updateVoucher,
    deleteVoucher,
    toggleStatus,
    syncVoucher,
    syncAll
  };
};
