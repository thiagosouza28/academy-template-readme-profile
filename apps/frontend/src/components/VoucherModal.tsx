import { Dialog, Transition } from '@headlessui/react';
import { Fragment, useEffect } from 'react';
import { Voucher, VoucherPayload } from '../types/voucher';
import { useForm } from 'react-hook-form';

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: VoucherPayload) => Promise<void> | void;
  voucher?: Voucher | null;
  loading?: boolean;
  locale: 'pt' | 'en';
}

const labels = {
  pt: {
    titleNew: 'Criar voucher',
    titleEdit: 'Editar voucher',
    deviceId: 'Device ID',
    password: 'Senha',
    dataLimit: 'Limite de dados (ex: 5G, 500M)',
    duration: 'Duração (ex: 30d, 7h)',
    username: 'Nome de usuário (opcional)',
    save: 'Salvar',
    cancel: 'Cancelar'
  },
  en: {
    titleNew: 'Create voucher',
    titleEdit: 'Edit voucher',
    deviceId: 'Device ID',
    password: 'Password',
    dataLimit: 'Data limit (e.g. 5G, 500M)',
    duration: 'Duration (e.g. 30d, 7h)',
    username: 'Username (optional)',
    save: 'Save',
    cancel: 'Cancel'
  }
};

const errorLabels = {
  pt: {
    deviceRequired: 'Device ID é obrigatório',
    devicePattern: 'Use apenas letras, números, hífen ou underscore',
    passwordRequired: 'Senha é obrigatória',
    dataLimitRequired: 'Informe o limite',
    dataLimitPattern: 'Use formatos como 500M, 2G',
    durationRequired: 'Informe a duração',
    durationPattern: 'Use formatos como 30d, 12h'
  },
  en: {
    deviceRequired: 'Device ID is required',
    devicePattern: 'Use only letters, numbers, hyphen or underscore',
    passwordRequired: 'Password is required',
    dataLimitRequired: 'Provide the data limit',
    dataLimitPattern: 'Use formats like 500M, 2G',
    durationRequired: 'Provide the duration',
    durationPattern: 'Use formats like 30d, 12h'
  }
};

type FormValues = {
  device_id: string;
  password: string;
  data_limit: string;
  duration: string;
  username?: string;
  is_active: boolean;
};

export const VoucherModal: React.FC<Props> = ({ open, onClose, onSubmit, voucher, loading, locale }) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<FormValues>({
    defaultValues: {
      device_id: '',
      password: '',
      data_limit: '5G',
      duration: '30d',
      username: '',
      is_active: true
    }
  });

  useEffect(() => {
    if (voucher) {
      reset({
        device_id: voucher.device_id,
        password: voucher.password,
        data_limit: voucher.data_limit,
        duration: voucher.duration,
        username: voucher.username ?? '',
        is_active: voucher.is_active
      });
    } else {
      reset({
        device_id: '',
        password: '',
        data_limit: '5G',
        duration: '30d',
        username: '',
        is_active: true
      });
    }
  }, [voucher, reset]);

  const onValid = async (values: FormValues) => {
    try {
      await onSubmit(values);
      onClose();
    } catch (error) {
      console.error(error);
    }
  };

  const t = labels[locale];
  const e = errorLabels[locale];

  return (
    <Transition appear show={open} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-200"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-150"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/60" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-6">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-200"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-150"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="backdrop-card w-full max-w-lg rounded-3xl p-8 shadow-2xl">
                <Dialog.Title className="text-2xl font-semibold mb-6">
                  {voucher ? t.titleEdit : t.titleNew}
                </Dialog.Title>

                <form onSubmit={handleSubmit(onValid)} className="space-y-5">
                  <div>
                    <label className="text-sm text-white/80 block mb-1">{t.deviceId}</label>
                    <input
                      className="w-full rounded-2xl bg-white/10 border border-white/20 px-4 py-3 focus:outline-none focus:border-indigo-400"
                      {...register('device_id', {
                        required: e.deviceRequired,
                        pattern: {
                          value: /^[\w-]+$/,
                          message: e.devicePattern
                        }
                      })}
                      disabled={!!voucher}
                    />
                    {errors.device_id && <p className="text-xs text-red-300 mt-1">{errors.device_id.message}</p>}
                  </div>

                  <div>
                    <label className="text-sm text-white/80 block mb-1">{t.password}</label>
                    <input
                      className="w-full rounded-2xl bg-white/10 border border-white/20 px-4 py-3 focus:outline-none focus:border-indigo-400"
                      type="text"
                      {...register('password', {
                        required: e.passwordRequired,
                        minLength: {
                          value: 4,
                          message: locale === 'pt' ? 'Mínimo de 4 caracteres' : 'Minimum of 4 characters'
                        }
                      })}
                    />
                    {errors.password && <p className="text-xs text-red-300 mt-1">{errors.password.message}</p>}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm text-white/80 block mb-1">{t.dataLimit}</label>
                      <input
                        className="w-full rounded-2xl bg-white/10 border border-white/20 px-4 py-3 focus:outline-none focus:border-indigo-400"
                        {...register('data_limit', {
                          required: e.dataLimitRequired,
                          pattern: {
                            value: /^\d+(?:[MGK])$/i,
                            message: e.dataLimitPattern
                          }
                        })}
                      />
                      {errors.data_limit && <p className="text-xs text-red-300 mt-1">{errors.data_limit.message}</p>}
                    </div>
                    <div>
                      <label className="text-sm text-white/80 block mb-1">{t.duration}</label>
                      <input
                        className="w-full rounded-2xl bg-white/10 border border-white/20 px-4 py-3 focus:outline-none focus:border-indigo-400"
                        {...register('duration', {
                          required: e.durationRequired,
                          pattern: {
                            value: /^\d+(?:[smhdw])$/i,
                            message: e.durationPattern
                          }
                        })}
                      />
                      {errors.duration && <p className="text-xs text-red-300 mt-1">{errors.duration.message}</p>}
                    </div>
                  </div>

                  <div>
                    <label className="text-sm text-white/80 block mb-1">{t.username}</label>
                    <input
                      className="w-full rounded-2xl bg-white/10 border border-white/20 px-4 py-3 focus:outline-none focus:border-indigo-400"
                      {...register('username')}
                    />
                  </div>

                  <div className="flex items-center gap-3">
                    <input type="checkbox" id="is_active" {...register('is_active')} className="h-4 w-4" />
                    <label htmlFor="is_active" className="text-sm text-white/80">
                      {locale === 'pt' ? 'Voucher ativo' : 'Active voucher'}
                    </label>
                  </div>

                  <div className="flex justify-end gap-3 pt-4">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20"
                    >
                      {t.cancel}
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-5 py-2 rounded-full bg-indigo-500 hover:bg-indigo-400 disabled:opacity-50"
                    >
                      {loading ? '...' : t.save}
                    </button>
                  </div>
                </form>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};
