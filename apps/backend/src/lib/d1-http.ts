import { Database } from './db';

interface D1Credentials {
  accountId: string;
  databaseId: string;
  apiToken: string;
}

const createUrl = ({ accountId, databaseId }: D1Credentials) =>
  `https://api.cloudflare.com/client/v4/accounts/${accountId}/d1/database/${databaseId}/query`;

export class D1HTTPDatabase implements Database {
  private readonly url: string;

  constructor(private readonly credentials: D1Credentials) {
    if (!credentials.accountId || !credentials.databaseId || !credentials.apiToken) {
      throw new Error('Credenciais do Cloudflare D1 ausentes');
    }
    this.url = createUrl(credentials);
  }

  private async execute<T = unknown>(sql: string, params: (string | number | null)[] = []): Promise<T[]> {
    const response = await fetch(this.url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.credentials.apiToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        sql: [
          {
            sql,
            params
          }
        ]
      })
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Falha ao executar consulta D1: ${response.status} ${text}`);
    }

    const payload = await response.json();

    if (payload.success === false) {
      const errorMessage = payload.errors?.[0]?.message ?? 'Resposta inválida do D1';
      throw new Error(`Erro na consulta D1: ${errorMessage}`);
    }

    const result = Array.isArray(payload.result) ? payload.result[0] : undefined;

    if (!result || result.success === false) {
      const error = result?.error ?? payload.errors?.[0]?.message ?? 'Resposta inválida do D1';
      throw new Error(`Erro na consulta D1: ${error}`);
    }

    return (result.results ?? []) as T[];
  }

  async all<T = unknown>(sql: string, params: (string | number | null)[] = []): Promise<T[]> {
    return this.execute<T>(sql, params);
  }

  async first<T = unknown>(sql: string, params: (string | number | null)[] = []): Promise<T | null> {
    const results = await this.all<T>(sql, params);
    return results.length ? results[0] : null;
  }

  async run(sql: string, params: (string | number | null)[] = []): Promise<void> {
    await this.execute(sql, params);
  }
}

export const createD1HTTPDatabase = () =>
  new D1HTTPDatabase({
    accountId: process.env.CLOUDFLARE_ACCOUNT_ID ?? '',
    databaseId: process.env.CLOUDFLARE_D1_DATABASE_ID ?? '',
    apiToken: process.env.CLOUDFLARE_API_TOKEN ?? ''
  });
