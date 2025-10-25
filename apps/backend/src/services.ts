import { createD1HTTPDatabase } from './lib/d1-http';
import type { Database } from './lib/db';
import type { MikroTikEnv } from './lib/mikrotik';

export interface Services {
  db: Database;
  mikrotik: MikroTikEnv;
}

const requiredEnv = [
  'MIKROTIK_IP',
  'MIKROTIK_USERNAME',
  'MIKROTIK_PASSWORD',
  'CLOUDFLARE_ACCOUNT_ID',
  'CLOUDFLARE_D1_DATABASE_ID',
  'CLOUDFLARE_API_TOKEN'
];

const missingEnv = () => requiredEnv.filter((key) => !(process.env[key] && process.env[key]!.length));

export const createServicesFromEnv = (): Services => {
  const missing = missingEnv();
  if (missing.length) {
    throw new Error(`Variáveis de ambiente ausentes: ${missing.join(', ')}`);
  }

  const mikrotik: MikroTikEnv = {
    MIKROTIK_IP: process.env.MIKROTIK_IP ?? '',
    MIKROTIK_USERNAME: process.env.MIKROTIK_USERNAME ?? '',
    MIKROTIK_PASSWORD: process.env.MIKROTIK_PASSWORD ?? ''
  };

  const db = createD1HTTPDatabase();

  return { db, mikrotik };
};
