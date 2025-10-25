import { RouterOSAPI } from 'node-routeros';

export interface MikroTikEnv {
  MIKROTIK_IP: string;
  MIKROTIK_USERNAME: string;
  MIKROTIK_PASSWORD: string;
}

export interface HotspotUserPayload {
  name: string;
  password: string;
  limitBytesTotal: number;
  uptimeLimit: number;
}

export const createClient = (env: MikroTikEnv) => {
  if (!env.MIKROTIK_IP || !env.MIKROTIK_USERNAME || !env.MIKROTIK_PASSWORD) {
    throw new Error('Variáveis de ambiente do MikroTik ausentes');
  }

  return new RouterOSAPI({
    host: env.MIKROTIK_IP,
    user: env.MIKROTIK_USERNAME,
    password: env.MIKROTIK_PASSWORD,
    timeout: 8000,
    keepalive: true
  });
};

export const withMikroTik = async <T>(env: MikroTikEnv, handler: (client: RouterOSAPI) => Promise<T>): Promise<T> => {
  const client = createClient(env);
  try {
    await client.connect();
    return await handler(client);
  } finally {
    await client.close();
  }
};

export const ensureHotspotUser = async (client: RouterOSAPI, payload: HotspotUserPayload) => {
  const existing = await client.write(['/ip/hotspot/user/print', `?name=${payload.name}`]);
  if (existing.length) {
    const userId = existing[0]['.id'];
    await client.write([
      '/ip/hotspot/user/set',
      `=.id=${userId}`,
      `=password=${payload.password}`,
      `=limit-bytes-total=${payload.limitBytesTotal}`,
      `=limit-uptime=${payload.uptimeLimit}`
    ]);
    return { updated: true };
  }

  await client.write([
    '/ip/hotspot/user/add',
    `=name=${payload.name}`,
    `=password=${payload.password}`,
    `=limit-bytes-total=${payload.limitBytesTotal}`,
    `=limit-uptime=${payload.uptimeLimit}`
  ]);

  return { created: true };
};
