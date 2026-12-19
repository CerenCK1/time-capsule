import { HttpError } from './errors.js';

// Runs after requireAuth. Registers the user as a student on the first request and replaces
// the token claims in req.user with { id, uid, name, email, role }.
export function loadUser(db) {
  const insert = db.prepare(`
    INSERT INTO users (firebase_uid, name, email) VALUES (?, ?, ?)
    ON CONFLICT (firebase_uid) DO NOTHING
  `);
  const select = db.prepare('SELECT id, firebase_uid AS uid, name, email, role FROM users WHERE firebase_uid = ?');

  return (req, _res, next) => {
    const { uid, name, email } = req.user;
    let user = select.get(uid);
    if (!user) {
      insert.run(uid, name ?? '', email);
      user = select.get(uid);
    }
    req.user = user;
    next();
  };
}

export const requireRole = (role) => (req, _res, next) => {
  next(req.user.role === role ? undefined : new HttpError(403, 'forbidden', 'Bu işlem için yetkiniz yok.'));
};
