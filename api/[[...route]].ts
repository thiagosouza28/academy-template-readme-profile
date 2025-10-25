import { handle } from '@hono/node-server/vercel';
import { createApp } from '../apps/backend/src/index';
import { createServicesFromEnv } from '../apps/backend/src/services';

export const config = {
  runtime: 'nodejs18.x'
};

const services = createServicesFromEnv();
const app = createApp(services);

export default handle(app);
