import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { createVoucher, deleteVoucher, getActiveVouchers, getVoucherById, getVouchers, updateVoucher } from './lib/db';
import { parseDataLimit, parseDuration } from './utils/conversions';
import { ensureHotspotUser, withMikroTik } from './lib/mikrotik';
import type { Services } from './services';

export const createApp = (services: Services) => {
  const app = new Hono<{ Variables: { services: Services } }>();

  app.use('*', cors());
  app.use('*', async (c, next) => {
    c.res.headers.set('Cache-Control', 'no-store');
    c.set('services', services);
    await next();
  });

  app.get('/api/vouchers', async (c) => {
    const { db } = c.get('services');
    const q = c.req.query('q') ?? undefined;
    const statusParam = c.req.query('status') ?? undefined;
    const status = statusParam === 'active' || statusParam === 'inactive' ? statusParam : undefined;
    const data = await getVouchers(db, { q, status });
    return c.json(data);
  });

  app.post('/api/vouchers', async (c) => {
    const { db } = c.get('services');
    const body = await c.req.json();
    if (!body.device_id || !body.password || !body.data_limit || !body.duration) {
      return c.json({ error: 'Campos obrigatórios ausentes' }, 400);
    }

    try {
      parseDataLimit(body.data_limit);
      parseDuration(body.duration);
    } catch (error) {
      return c.json({ error: error instanceof Error ? error.message : 'Dados inválidos' }, 400);
    }

    try {
      const voucher = await createVoucher(db, {
        device_id: body.device_id,
        password: body.password,
        data_limit: body.data_limit,
        duration: body.duration,
        username: body.username ?? null,
        is_active: body.is_active === false ? 0 : 1
      });
      return c.json(voucher, 201);
    } catch (error) {
      return c.json({ error: error instanceof Error ? error.message : 'Erro ao criar voucher' }, 400);
    }
  });

  app.put('/api/vouchers/:id', async (c) => {
    const { db } = c.get('services');
    const id = Number(c.req.param('id'));
    if (Number.isNaN(id)) return c.json({ error: 'ID inválido' }, 400);
    const body = await c.req.json();

    if (body.data_limit) {
      try {
        parseDataLimit(body.data_limit);
      } catch (error) {
        return c.json({ error: error instanceof Error ? error.message : 'Dados inválidos' }, 400);
      }
    }

    if (body.duration) {
      try {
        parseDuration(body.duration);
      } catch (error) {
        return c.json({ error: error instanceof Error ? error.message : 'Duração inválida' }, 400);
      }
    }

    try {
      const voucher = await updateVoucher(db, id, {
        password: body.password,
        data_limit: body.data_limit,
        duration: body.duration,
        username: body.username,
        is_active: body.is_active !== undefined ? (body.is_active ? 1 : 0) : undefined
      });
      if (!voucher) return c.json({ error: 'Voucher não encontrado' }, 404);
      return c.json(voucher);
    } catch (error) {
      return c.json({ error: error instanceof Error ? error.message : 'Erro ao atualizar voucher' }, 400);
    }
  });

  app.delete('/api/vouchers/:id', async (c) => {
    const { db } = c.get('services');
    const id = Number(c.req.param('id'));
    if (Number.isNaN(id)) return c.json({ error: 'ID inválido' }, 400);
    await deleteVoucher(db, id);
    return c.json({ success: true });
  });

  app.get('/api/mikrotik/test', async (c) => {
    const { mikrotik } = c.get('services');
    try {
      await withMikroTik(mikrotik, async (client) => {
        await client.write(['/system/identity/print']);
      });
      return c.json({ connected: true, message: 'Conexão com MikroTik bem-sucedida' });
    } catch (error) {
      return c.json({ connected: false, message: error instanceof Error ? error.message : 'Falha na conexão' }, 503);
    }
  });

  const syncVoucher = async (svc: Services, id: number) => {
    const { db, mikrotik } = svc;
    const voucher = await getVoucherById(db, id);
    if (!voucher) throw new Error('Voucher não encontrado');
    if (!voucher.is_active) throw new Error('Voucher inativo');
    await withMikroTik(mikrotik, async (client) => {
      await ensureHotspotUser(client, {
        name: voucher.username || voucher.device_id,
        password: voucher.password,
        limitBytesTotal: voucher.dataLimitBytes,
        uptimeLimit: voucher.durationSeconds
      });
    });
    return { success: true };
  };

  app.post('/api/vouchers/:id/sync', async (c) => {
    const id = Number(c.req.param('id'));
    if (Number.isNaN(id)) return c.json({ error: 'ID inválido' }, 400);
    try {
      const result = await syncVoucher(c.get('services'), id);
      return c.json(result);
    } catch (error) {
      return c.json({ error: error instanceof Error ? error.message : 'Falha na sincronização' }, 400);
    }
  });

  app.post('/api/vouchers/sync-all', async (c) => {
    const { db, mikrotik } = c.get('services');
    try {
      const vouchers = await getActiveVouchers(db);
      const synced: number[] = [];
      await withMikroTik(mikrotik, async (client) => {
        for (const voucher of vouchers) {
          try {
            await ensureHotspotUser(client, {
              name: voucher.username || voucher.device_id,
              password: voucher.password,
              limitBytesTotal: voucher.dataLimitBytes,
              uptimeLimit: voucher.durationSeconds
            });
            synced.push(voucher.id);
          } catch (error) {
            console.error('Falha ao sincronizar voucher', voucher.device_id, error);
          }
        }
      });
      return c.json({ success: true, synced });
    } catch (error) {
      return c.json({ error: error instanceof Error ? error.message : 'Falha na sincronização' }, 400);
    }
  });

  return app;
};

export type AppType = ReturnType<typeof createApp>;
