import { parseDataLimit, parseDuration } from '../utils/conversions';

export interface Database {
  all<T = unknown>(sql: string, params?: (string | number | null)[]): Promise<T[]>;
  first<T = unknown>(sql: string, params?: (string | number | null)[]): Promise<T | null>;
  run(sql: string, params?: (string | number | null)[]): Promise<void>;
}

export interface VoucherRow {
  id: number;
  device_id: string;
  password: string;
  data_limit: string;
  duration: string;
  username?: string | null;
  is_active: number;
  created_at: string;
  updated_at: string;
}

export interface Voucher extends VoucherRow {
  is_active: boolean;
  dataLimitBytes: number;
  durationSeconds: number;
}

export const mapVoucher = (row: VoucherRow): Voucher => ({
  ...row,
  is_active: !!row.is_active,
  dataLimitBytes: parseDataLimit(row.data_limit),
  durationSeconds: parseDuration(row.duration)
});

export const getVouchers = async (db: Database, filters: { q?: string; status?: 'active' | 'inactive' }) => {
  let query = 'SELECT * FROM vouchers';
  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (filters.q) {
    conditions.push('(device_id LIKE ? OR username LIKE ?)');
    params.push(`%${filters.q}%`, `%${filters.q}%`);
  }

  if (filters.status) {
    conditions.push('is_active = ?');
    params.push(filters.status === 'active' ? 1 : 0);
  }

  if (conditions.length) {
    query += ` WHERE ${conditions.join(' AND ')}`;
  }

  query += ' ORDER BY created_at DESC';

  const result = await db.all<VoucherRow>(query, params);
  const vouchers = result.map(mapVoucher);

  const counts =
    (await db.first<{ total: number; active: number; inactive: number }>(
      'SELECT SUM(1) as total, SUM(is_active) as active, SUM(CASE WHEN is_active = 0 THEN 1 ELSE 0 END) as inactive FROM vouchers'
    )) ?? {
      total: 0,
      active: 0,
      inactive: 0
    };

  return {
    vouchers,
    counts: {
      total: counts.total ?? 0,
      active: counts.active ?? 0,
      inactive: counts.inactive ?? 0
    }
  };
};

export const getVoucherById = async (db: Database, id: number) => {
  const row = await db.first<VoucherRow>('SELECT * FROM vouchers WHERE id = ?', [id]);
  return row ? mapVoucher(row) : null;
};

export const getVoucherByDeviceId = async (db: Database, deviceId: string) => {
  const row = await db.first<VoucherRow>('SELECT * FROM vouchers WHERE device_id = ?', [deviceId]);
  return row ? mapVoucher(row) : null;
};

export const createVoucher = async (
  db: Database,
  payload: {
    device_id: string;
    password: string;
    data_limit: string;
    duration: string;
    username?: string | null;
    is_active?: number;
  }
): Promise<Voucher> => {
  const now = new Date().toISOString();
  await db.run(
    'INSERT INTO vouchers (device_id, password, data_limit, duration, username, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [
      payload.device_id,
      payload.password,
      payload.data_limit,
      payload.duration,
      payload.username ?? null,
      payload.is_active ?? 1,
      now,
      now
    ]
  );

  const voucher = await getVoucherByDeviceId(db, payload.device_id);
  if (!voucher) throw new Error('Erro ao recuperar voucher criado');
  return voucher;
};

export const updateVoucher = async (
  db: Database,
  id: number,
  payload: Partial<Omit<VoucherRow, 'id' | 'created_at' | 'updated_at'>>
) => {
  const fields: string[] = [];
  const values: (string | number | null)[] = [];

  Object.entries(payload).forEach(([key, value]) => {
    if (value !== undefined) {
      fields.push(`${key} = ?`);
      values.push(value as string | number | null);
    }
  });

  if (!fields.length) return getVoucherById(db, id);

  values.push(new Date().toISOString());
  values.push(id);

  await db.run(`UPDATE vouchers SET ${fields.join(', ')}, updated_at = ? WHERE id = ?`, values);
  return getVoucherById(db, id);
};

export const deleteVoucher = async (db: Database, id: number) => {
  await db.run('DELETE FROM vouchers WHERE id = ?', [id]);
  return { success: true };
};

export const getActiveVouchers = async (db: Database) => {
  const result = await db.all<VoucherRow>('SELECT * FROM vouchers WHERE is_active = 1');
  return result.map(mapVoucher);
};
