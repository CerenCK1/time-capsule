import { Router } from 'express';

export function capsulesRouter({ db, queue, config, now, limits }) {
  const router = Router();
  return router;
}
