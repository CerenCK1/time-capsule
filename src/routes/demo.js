import { Router } from 'express';

export function demoRouter({ db, queue, config, now, limits }) {
  const router = Router();
  return router;
}
