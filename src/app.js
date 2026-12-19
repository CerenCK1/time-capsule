import express from 'express';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { firebaseVerifier, requireAuth } from './auth.js';
import { loadUser } from './middleware/auth.js';
import { errorHandler, notFoundHandler } from './middleware/errors.js';
import { createLimits } from './middleware/rateLimit.js';
import { analysesRouter } from './routes/analyses.js';
import { capsulesRouter } from './routes/capsules.js';
import { classesRouter } from './routes/classes.js';
import { demoRouter } from './routes/demo.js';
import { meRouter } from './routes/me.js';
import { reviewRouter } from './routes/review.js';
import { summaryRouter } from './routes/summary.js';

const WEB_DIST = fileURLToPath(new URL('../web/dist', import.meta.url));

function isDbReady(db) {
  try {
    return Boolean(db.prepare('SELECT 1 FROM sqlite_master').get());
  } catch {
    return false;
  }
}

export function createApp({
  db,
  queue,
  config,
  verifyIdToken = firebaseVerifier(config.firebaseProjectId),
  now = () => new Date(),
  webDist = WEB_DIST,
}) {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'time-capsule',
      uptime: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
      env: config.env,
      db: isDbReady(db),
      llm: queue.llmReady,
    });
  });

  const deps = { db, queue, config, now, limits: createLimits({ now }) };
  const api = express.Router();
  api.use(requireAuth(verifyIdToken), loadUser(db));
  api.use('/me', meRouter(deps));
  api.use('/classes', classesRouter(deps));
  api.use('/capsules', capsulesRouter(deps));
  api.use('/capsules', summaryRouter(deps));
  api.use('/analyses', analysesRouter(deps));
  if (config.demoMode) api.use('/demo', demoRouter(deps));
  api.use(reviewRouter(deps)); // /reviews, /scores/:id and /suggestions/:id
  api.use(notFoundHandler);
  app.use('/api', api);

  // Serve the built React app (web/dist) and fall back to index.html for client routes.
  if (existsSync(webDist)) {
    app.use(express.static(webDist));
    app.get(/^(?!\/api\/).*/, (_req, res) => res.sendFile('index.html', { root: webDist }));
  }

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
