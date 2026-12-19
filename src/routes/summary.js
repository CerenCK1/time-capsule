import { Router } from 'express';

export function summaryRouter({ db, queue, config, now, limits }) {
  const router = Router();
  return router;
}
