export function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  const status = err.status || 500;
  res.status(status).json({ error: status === 500 ? "Something went wrong. Please try again." : err.message, details: err.details || null });
}
export function notFoundHandler(req, res) { res.status(404).json({ error: "Route not found." }); }
export const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
