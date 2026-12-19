import express from 'express';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { firebaseVerifier, requireAuth } from './auth.js';

const WEB_DIST = fileURLToPath(new URL('../web/dist', import.meta.url));

export function createApp({ verifyIdToken = firebaseVerifier(), webDist = WEB_DIST } = {}) {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'time-capsule',
      uptime: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
      env: process.env.NODE_ENV ?? 'development',
    });
  });

  const api = express.Router();
  api.use(requireAuth(verifyIdToken));
  api.get('/me', (req, res) => res.json(req.user));
  api.use((_req, res) => res.status(404).json({ error: 'Bulunamadı.' }));
  app.use('/api', api);

  // Serve the built React app (web/dist) and fall back to index.html for client routes.
  if (existsSync(webDist)) {
    app.use(express.static(webDist));
    app.get(/^(?!\/api\/).*/, (_req, res) => res.sendFile('index.html', { root: webDist }));
  }

  return app;
}
