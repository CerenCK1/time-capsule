import { Router } from 'express';

export function analysesRouter({ db, queue, config, now, limits }) {
  const router = Router();
  return router;
}
