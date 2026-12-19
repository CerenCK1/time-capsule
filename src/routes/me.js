import { Router } from 'express';

export function meRouter({ config }) {
  const router = Router();

  router.get('/', (req, res) => {
    const { id, name, email, role } = req.user;
    res.json({ id, name, email, role, demo: config.demoMode });
  });

  return router;
}
