import { initializeApp, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { HttpError } from './middleware/errors.js';

// Verifies Firebase ID tokens using only the project ID: no service account key is needed.
export function firebaseVerifier(projectId) {
  return async (token) => {
    if (!projectId) throw new Error('FIREBASE_PROJECT_ID is not set');
    const app = getApps()[0] ?? initializeApp({ projectId });
    return getAuth(app).verifyIdToken(token);
  };
}

// Express middleware: requires "Authorization: Bearer <Firebase ID token>".
export function requireAuth(verifyIdToken) {
  return async (req, _res, next) => {
    const match = /^Bearer (.+)$/.exec(req.get('authorization') ?? '');
    if (!match) return next(new HttpError(401, 'unauthenticated', 'Giriş yapmanız gerekiyor.'));
    let decoded;
    try {
      decoded = await verifyIdToken(match[1]);
    } catch {
      return next(new HttpError(401, 'unauthenticated', 'Oturum geçersiz veya süresi dolmuş.'));
    }
    req.user = { uid: decoded.uid, email: decoded.email ?? null, name: decoded.name ?? null };
    next();
  };
}
