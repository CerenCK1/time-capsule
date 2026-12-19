import { once } from 'node:events';
import { createQueue } from '../src/agent/queue.js';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';
import { openDb } from '../src/db/index.js';

// Fake sign-in: the token "test:ada" belongs to the user with UID "ada".
async function verifyIdToken(token) {
  const uid = /^test:(\w+)$/.exec(token)?.[1];
  if (!uid) throw new Error('bad token');
  return { uid, email: `${uid}@example.com`, name: uid };
}

// Starts the app with an in-memory database, fake sign-in and no model.
// request('/api/me', { as: 'ada', method: 'PATCH', body: { name: 'Ada' } }) returns { status, body }.
export async function makeApp({ config, now, llm = null, queue, webDist = '/nonexistent' } = {}) {
  const fullConfig = { ...loadConfig({ DB_PATH: ':memory:', DEMO_MODE: 'true' }), ...config };
  const db = openDb(fullConfig.dbPath);
  const appQueue = queue ?? createQueue({ db, config: fullConfig, llm });
  const app = createApp({ db, queue: appQueue, config: fullConfig, verifyIdToken, now, webDist });
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  server.unref(); // an open test server must not keep the process alive

  async function request(path, { as, method = 'GET', body, headers = {} } = {}) {
    const res = await fetch(`http://127.0.0.1:${server.address().port}${path}`, {
      method,
      headers: {
        ...(as && { Authorization: `Bearer test:${as}` }),
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...headers,
      },
      body: body === undefined || typeof body === 'string' ? body : JSON.stringify(body),
    });
    return { status: res.status, body: await res.json() };
  }

  return { app, db, queue: appQueue, config: fullConfig, request };
}
