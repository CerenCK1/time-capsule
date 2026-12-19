import { HttpError } from './errors.js';

// Counts requests per user in memory: there is a single Node process.
function rateLimit({ max, windowMs, now }) {
  const hits = new Map();
  return (req, _res, next) => {
    const time = now().getTime();
    const recent = (hits.get(req.user.id) ?? []).filter((hit) => time - hit < windowMs);
    const allowed = recent.length < max;
    if (allowed) recent.push(time);
    hits.set(req.user.id, recent);
    next(allowed ? undefined : new HttpError(429, 'rate_limited', 'Çok fazla deneme yaptınız. Biraz sonra tekrar deneyin.'));
  };
}

export function createLimits({ now }) {
  return {
    analysis: rateLimit({ max: 30, windowMs: 60 * 60 * 1000, now }), // responses and retries share it
    join: rateLimit({ max: 10, windowMs: 60 * 1000, now }),
  };
}
