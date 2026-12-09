export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
}

export function errorHandler(err, _req, res, _next) {
  const status = err.statusCode || (err.name === "ValidationError" ? 400 : 500);
  const message =
    err.code === 11000
      ? "A record with this unique identifier already exists."
      : err.message || "Internal server error";

  if (status >= 500) {
    console.error("[API Error]", err);
  }

  res.status(status).json({ message });
}
