import { buildApp } from './app.js';
import { createLeadStore } from './db.js';
import { GigaChatAnalyzer } from './gigachat.js';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL is required');
}
const authKey = process.env.GIGACHAT_AUTH_KEY;
if (!authKey) {
  throw new Error('GIGACHAT_AUTH_KEY is required');
}

const database = createLeadStore(connectionString);
const analyzer = new GigaChatAnalyzer({
  authKey,
  scope: process.env.GIGACHAT_SCOPE ?? 'GIGACHAT_API_PERS',
  model: process.env.GIGACHAT_MODEL ?? 'GigaChat-2',
});
const app = buildApp(database.store, analyzer);
app.addHook('onClose', async () => database.close());

try {
  await database.check();
  await app.listen({ port: Number(process.env.PORT ?? 3000), host: '0.0.0.0' });
} catch (error) {
  app.log.error(error);
  await app.close();
  process.exitCode = 1;
}
