import { initializeApp, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

// Verifies Firebase ID tokens using only the project ID: no service account key is needed.
export function firebaseVerifier(projectId = process.env.FIREBASE_PROJECT_ID) {
  return async (token) => {
    if (!projectId) throw new Error('FIREBASE_PROJECT_ID is not set');
    const app = getApps()[0] ?? initializeApp({ projectId });
    return getAuth(app).verifyIdToken(token);
  };
}

// Express middleware: requires "Authorization: Bearer <Firebase ID token>".
export function requireAuth(verifyIdToken) {
  return async (req, res, next) => {
    const match = /^Bearer (.+)$/.exec(req.get('authorization') ?? '');
    if (!match) return res.status(401).json({ error: 'Giriş yapmanız gerekiyor.' });
    try {
      const decoded = await verifyIdToken(match[1]);
      req.user = {
        uid: decoded.uid,
        email: decoded.email ?? null,
        name: decoded.name ?? null,
        provider: decoded.firebase?.sign_in_provider ?? null,
      };
      next();
    } catch {
      res.status(401).json({ error: 'Oturum geçersiz veya süresi dolmuş.' });
    }
  };
}
