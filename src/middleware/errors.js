export class HttpError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

// Express 4 does not catch errors thrown in async handlers: wrap every async route with this.
export const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve().then(() => handler(req, res, next)).catch(next);

export function notFoundHandler(_req, _res, next) {
  next(new HttpError(404, 'not_found', 'Bulunamadı.'));
}

// Sends every error as { error, code }. Must be the last middleware.
export function errorHandler(err, _req, res, next) {
  if (res.headersSent) return next(err);
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message, code: err.code });
  }
  // Errors raised by Express itself, such as malformed JSON or a body that is too large.
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: 'Geçersiz istek.', code: 'invalid_input' });
  }
  console.error(err);
  res.status(500).json({ error: 'Beklenmeyen bir hata oluştu.', code: 'internal_error' });
}
