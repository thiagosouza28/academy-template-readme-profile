export interface Voucher {
  id: number;
  device_id: string;
  password: string;
  data_limit: string;
  duration: string;
  username?: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  dataLimitBytes: number;
  durationSeconds: number;
}

export type VoucherPayload = Omit<Voucher, 'id' | 'created_at' | 'updated_at' | 'dataLimitBytes' | 'durationSeconds'>;

export interface VoucherResponse {
  vouchers: Voucher[];
  counts: {
    total: number;
    active: number;
    inactive: number;
  };
}
