import { Router } from 'express';
import { HttpError } from '../middleware/errors.js';

const MAX_NAME_LENGTH = 80;

export function meRouter({ db, config }) {
  const router = Router();
  const toJson = ({ id, name, email, role }) => ({ id, name, email, role, demo: config.demoMode });

  router.get('/', (req, res) => {
    res.json(toJson(req.user));
  });

  // Only the name can change. Other fields in the body, such as role, are ignored.
  router.patch('/', (req, res) => {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    if (!name || name.length > MAX_NAME_LENGTH) {
      throw new HttpError(400, 'invalid_input', `Ad 1 ile ${MAX_NAME_LENGTH} karakter arasında olmalı.`);
    }
    db.prepare('UPDATE users SET name = ? WHERE id = ?').run(name, req.user.id);
    res.json(toJson({ ...req.user, name }));
  });

  return router;
}
